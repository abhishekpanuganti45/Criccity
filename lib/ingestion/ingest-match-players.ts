/**
 * Cricsheet JSON → Supabase match_players ingestion script.
 *
 * Populates the Playing XI for each match from the Cricsheet `info.players` field.
 *
 * Usage:
 *   npx tsx lib/ingestion/ingest-match-players.ts <path-to-cricsheet-json> [--dry-run]
 *   npx tsx lib/ingestion/ingest-match-players.ts ./data/*.json
 *
 * Requirements:
 *   - NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *   - The match must already exist in the `matches` table (matched by slug).
 *   - All players referenced must already exist in the `players` table.
 *
 * Source fields used:
 *   - info.players: { "Team Name": ["Player1", "Player2", ...] }
 *     Each key is a team name, each value is an ordered array of player names.
 *     Array position determines playing_order (1-indexed).
 *   - Captain/WK flags default to false — no reliable source currently available.
 *
 * Idempotency:
 *   Uses ON CONFLICT (match_id, player_id) DO UPDATE so re-running the same
 *   file overwrites existing rows without duplication.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import * as fs from "node:fs"
import * as path from "node:path"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabase = SupabaseClient<any, any, any>

// ---------------------------------------------------------------------------
// Supabase client (service role — bypasses RLS)
// ---------------------------------------------------------------------------

function loadEnv(): void {
  try {
    const dotenvPath = path.resolve(process.cwd(), ".env.local")
    if (fs.existsSync(dotenvPath)) {
      const envContent = fs.readFileSync(dotenvPath, "utf-8")
      for (const line of envContent.split("\n")) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const eqIndex = trimmed.indexOf("=")
        if (eqIndex === -1) continue
        const key = trimmed.slice(0, eqIndex).trim()
        const value = trimmed
          .slice(eqIndex + 1)
          .trim()
          .replace(/^["']|["']$/g, "")
        if (!process.env[key]) {
          process.env[key] = value
        }
      }
    }
  } catch {
    // best-effort
  }
}

function getSupabase(): AnySupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
    )
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

// ---------------------------------------------------------------------------
// Cricsheet JSON types (subset for match_players)
// ---------------------------------------------------------------------------

interface CricsheetJSON {
  meta: { data_version?: string; revision?: number }
  info: {
    teams?: string[]
    players?: Record<string, string[]>
    dates?: string[]
    event?: { name?: string; match_number?: number }
    match_number?: number
    match_type_number?: number
    season?: string
    [key: string]: unknown
  }
  innings?: unknown[]
}

// ---------------------------------------------------------------------------
// Match slug derivation (same logic as ingest-deliveries.ts)
// ---------------------------------------------------------------------------

function deriveCricsheetSlug(info: CricsheetJSON["info"]): string | null {
  const teams = info.teams
  if (!teams || teams.length < 2) return null

  const matchNumber =
    info.match_number ??
    info.match_type_number ??
    info.event?.match_number
  const dates = info.dates
  if (!dates || dates.length === 0) return null

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

  const date = new Date(dates[0])
  const day = date.getDate()
  const mon = date.toLocaleString("en-US", { month: "short" }).toLowerCase()

  const numPart = matchNumber ? `${matchNumber}-match` : "match"

  return `${slugify(teams[0])}-vs-${slugify(teams[1])}-${numPart}-${day}-${mon}`
}

// ---------------------------------------------------------------------------
// Caches
// ---------------------------------------------------------------------------

const playerCache = new Map<string, string>()
const teamCache = new Map<string, string>()

const MATCH_PLAYER_ALIASES: Record<string, string> = {
  "Sharjah Warriors": "Sharjah Warriorz",
}

async function loadTeams(supabase: AnySupabase): Promise<void> {
  if (teamCache.size > 0) return
  const { data, error } = await supabase.from("teams").select("id, name")
  if (error) throw new Error(`Team lookup failed: ${error.message}`)
  for (const t of data ?? []) {
    teamCache.set(t.name, t.id)
  }
  for (const [alias, canonical] of Object.entries(MATCH_PLAYER_ALIASES)) {
    const id = teamCache.get(canonical)
    if (id && !teamCache.has(alias)) {
      teamCache.set(alias, id)
    }
  }
}

async function resolvePlayerIds(
  supabase: AnySupabase,
  names: string[]
): Promise<void> {
  const missing = Array.from(new Set(names)).filter(
    (n) => !playerCache.has(n)
  )
  if (missing.length === 0) return

  const { data, error } = await supabase
    .from("players")
    .select("id, full_name")
    .in("full_name", missing)

  if (error) throw new Error(`Player lookup failed: ${error.message}`)

  for (const p of data ?? []) {
    playerCache.set(p.full_name, p.id)
  }
}

// ---------------------------------------------------------------------------
// Core ingestion for one file
// ---------------------------------------------------------------------------

interface IngestionResult {
  file: string
  status: "success" | "skipped" | "failed"
  inserted: number
  reason?: string
  unmatchedPlayers: string[]
  unmatchedTeams: string[]
}

async function ingestFile(
  supabase: AnySupabase,
  filePath: string,
  dryRun: boolean
): Promise<IngestionResult> {
  const fileName = path.basename(filePath)

  let raw: CricsheetJSON
  try {
    raw = JSON.parse(fs.readFileSync(filePath, "utf-8"))
  } catch {
    return {
      file: fileName,
      status: "failed",
      inserted: 0,
      reason: "Invalid JSON",
      unmatchedPlayers: [],
      unmatchedTeams: [],
    }
  }

  const info = raw.info
  if (!info.players || Object.keys(info.players).length === 0) {
    return {
      file: fileName,
      status: "skipped",
      inserted: 0,
      reason: "No info.players field in Cricsheet JSON",
      unmatchedPlayers: [],
      unmatchedTeams: [],
    }
  }

  // Resolve match by slug
  const slug = deriveCricsheetSlug(info)
  if (!slug) {
    return {
      file: fileName,
      status: "failed",
      inserted: 0,
      reason: "Cannot derive match slug from info block",
      unmatchedPlayers: [],
      unmatchedTeams: [],
    }
  }

  const { data: matchRow, error: matchErr } = await supabase
    .from("matches")
    .select("id")
    .eq("slug", slug)
    .maybeSingle()

  if (matchErr) {
    return {
      file: fileName,
      status: "failed",
      inserted: 0,
      reason: `Match lookup error: ${matchErr.message}`,
      unmatchedPlayers: [],
      unmatchedTeams: [],
    }
  }

  if (!matchRow) {
    // Slug derivation in ingest-deliveries uses a different format than the
    // new SEO slugs (ipl-2026-match-N-team-vs-team). Try matching by
    // team names + match number instead.
    const matchResult = await findMatchByTeamsAndNumber(supabase, info)
    if (!matchResult) {
      return {
        file: fileName,
        status: "failed",
        inserted: 0,
        reason: `Match not found for slug "${slug}" or by team+number lookup`,
        unmatchedPlayers: [],
        unmatchedTeams: [],
      }
    }
    return await processMatch(
      supabase,
      matchResult,
      info.players,
      fileName,
      dryRun
    )
  }

  return await processMatch(
    supabase,
    matchRow.id,
    info.players,
    fileName,
    dryRun
  )
}

async function findMatchByTeamsAndNumber(
  supabase: AnySupabase,
  info: CricsheetJSON["info"]
): Promise<string | null> {
  const teams = info.teams
  if (!teams || teams.length < 2) return null

  const teamAId = teamCache.get(teams[0])
  const teamBId = teamCache.get(teams[1])
  if (!teamAId || !teamBId) return null

  const matchNumber =
    info.event?.match_number ?? info.match_number ?? info.match_type_number
  if (!matchNumber) return null

  // Try both match_number formats: "12" and "Match 12"
  const candidates = [String(matchNumber), `Match ${matchNumber}`]
  const { data } = await supabase
    .from("matches")
    .select("id")
    .in("match_number", candidates)
    .or(
      `and(team_a_id.eq.${teamAId},team_b_id.eq.${teamBId}),and(team_a_id.eq.${teamBId},team_b_id.eq.${teamAId})`
    )
    .limit(1)
    .maybeSingle()

  return data?.id ?? null
}

async function processMatch(
  supabase: AnySupabase,
  matchId: string,
  playersMap: Record<string, string[]>,
  fileName: string,
  dryRun: boolean
): Promise<IngestionResult> {
  const unmatchedPlayers: string[] = []
  const unmatchedTeams: string[] = []

  // Collect all player names for batch resolution
  const allNames: string[] = []
  for (const names of Object.values(playersMap)) {
    allNames.push(...names)
  }

  try {
    await resolvePlayerIds(supabase, allNames)
  } catch (e) {
    return {
      file: fileName,
      status: "failed",
      inserted: 0,
      reason: (e as Error).message,
      unmatchedPlayers: [],
      unmatchedTeams: [],
    }
  }

  const rows: Record<string, unknown>[] = []

  for (const [teamName, playerNames] of Object.entries(playersMap)) {
    const teamId = teamCache.get(teamName)
    if (!teamId) {
      unmatchedTeams.push(teamName)
      continue
    }

    for (let i = 0; i < playerNames.length; i++) {
      const name = playerNames[i]
      const playerId = playerCache.get(name)
      if (!playerId) {
        unmatchedPlayers.push(`${name} (${teamName})`)
        continue
      }

      rows.push({
        match_id: matchId,
        team_id: teamId,
        player_id: playerId,
        playing_order: i + 1,
        is_captain: false,
        is_wicketkeeper: false,
      })
    }
  }

  if (rows.length === 0) {
    return {
      file: fileName,
      status: "skipped",
      inserted: 0,
      reason:
        unmatchedPlayers.length > 0
          ? `All ${unmatchedPlayers.length} players unmatched in DB`
          : "No players to insert",
      unmatchedPlayers,
      unmatchedTeams,
    }
  }

  if (dryRun) {
    return {
      file: fileName,
      status: "success",
      inserted: rows.length,
      reason: "DRY RUN — no rows written",
      unmatchedPlayers,
      unmatchedTeams,
    }
  }

  const { error: upsertErr } = await supabase
    .from("match_players")
    .upsert(rows, {
      onConflict: "match_id,player_id",
      ignoreDuplicates: false,
    })

  if (upsertErr) {
    return {
      file: fileName,
      status: "failed",
      inserted: 0,
      reason: `Upsert failed: ${upsertErr.message}`,
      unmatchedPlayers,
      unmatchedTeams,
    }
  }

  return {
    file: fileName,
    status: "success",
    inserted: rows.length,
    unmatchedPlayers,
    unmatchedTeams,
  }
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------

async function main() {
  loadEnv()

  const args = process.argv.slice(2)
  const dryRun = args.includes("--dry-run")
  const files = args.filter((a) => !a.startsWith("--"))

  if (files.length === 0) {
    console.error(
      "Usage: npx tsx lib/ingestion/ingest-match-players.ts <file.json> [--dry-run]"
    )
    process.exit(1)
  }

  const supabase = getSupabase()

  // Pre-load reference data
  await loadTeams(supabase)

  console.log(`Loaded ${teamCache.size} teams`)

  const results: IngestionResult[] = []

  for (const filePath of files) {
    const resolved = path.resolve(filePath)
    if (!fs.existsSync(resolved)) {
      results.push({
        file: filePath,
        status: "failed",
        inserted: 0,
        reason: "File not found",
        unmatchedPlayers: [],
        unmatchedTeams: [],
      })
      continue
    }

    console.log(`\nProcessing: ${path.basename(resolved)}...`)
    const result = await ingestFile(supabase, resolved, dryRun)
    results.push(result)

    const icon =
      result.status === "success"
        ? "OK"
        : result.status === "skipped"
          ? "SKIP"
          : "FAIL"
    console.log(
      `  [${icon}] ${result.inserted} match_players${result.reason ? ` — ${result.reason}` : ""}`
    )

    if (result.unmatchedTeams.length > 0) {
      console.log(
        `  [WARN] Unmatched teams: ${result.unmatchedTeams.join(", ")}`
      )
    }
    if (result.unmatchedPlayers.length > 0) {
      console.log(
        `  [WARN] Unmatched players (${result.unmatchedPlayers.length}):`
      )
      for (const p of result.unmatchedPlayers) {
        console.log(`         - ${p}`)
      }
    }
  }

  // Summary
  const success = results.filter((r) => r.status === "success").length
  const skipped = results.filter((r) => r.status === "skipped").length
  const failed = results.filter((r) => r.status === "failed").length
  const totalInserted = results.reduce((s, r) => s + r.inserted, 0)
  const totalUnmatched = results.reduce(
    (s, r) => s + r.unmatchedPlayers.length,
    0
  )

  console.log(
    `\nDone. ${success} success, ${skipped} skipped, ${failed} failed.`
  )
  console.log(`  ${totalInserted} match_players inserted.`)
  if (totalUnmatched > 0) {
    console.log(
      `  ${totalUnmatched} players could not be matched to the players table.`
    )
  }

  if (failed > 0) process.exit(1)
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
