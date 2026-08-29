/**
 * Cricsheet JSON → Supabase deliveries ingestion script.
 *
 * Usage:
 *   npx tsx lib/ingestion/ingest-deliveries.ts <path-to-cricsheet-json> [--dry-run]
 *   npx tsx lib/ingestion/ingest-deliveries.ts ./data/match1.json
 *   npx tsx lib/ingestion/ingest-deliveries.ts ./data/*.json
 *
 * Requirements:
 *   - NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *   - The match must already exist in the `matches` table (matched by slug).
 *   - All players referenced must already exist in the `players` table.
 *   - The innings rows must already exist in the `innings` table.
 *
 * Idempotency:
 *   Uses ON CONFLICT (innings_id, over_number, delivery_number) DO UPDATE
 *   so re-running the same file overwrites existing deliveries without duplication.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import * as fs from "node:fs"
import * as path from "node:path"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabase = SupabaseClient<any, any, any>

// ---------------------------------------------------------------------------
// Supabase client (service role — bypasses RLS)
// ---------------------------------------------------------------------------

function getSupabase(): AnySupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

// ---------------------------------------------------------------------------
// Cricsheet JSON types (subset relevant for deliveries)
// ---------------------------------------------------------------------------

interface CricsheetRuns {
  batter: number
  extras: number
  total: number
  non_boundary?: boolean
}

interface CricsheetWicket {
  kind: string
  player_out: string
  fielders?: Array<{ name: string; substitute?: boolean }>
}

interface CricsheetDelivery {
  batter: string
  bowler: string
  non_striker: string
  runs: CricsheetRuns
  extras?: Record<string, number>
  wickets?: CricsheetWicket[]
  replacements?: Record<string, unknown>
  review?: Record<string, unknown>
}

interface CricsheetOver {
  over: number
  deliveries: CricsheetDelivery[]
}

interface CricsheetInnings {
  team: string
  overs?: CricsheetOver[]
  super_over?: boolean
}

interface CricsheetMeta {
  data_version?: string
  revision?: number
}

interface CricsheetJSON {
  meta: CricsheetMeta
  info: Record<string, unknown>
  innings?: CricsheetInnings[]
}

// ---------------------------------------------------------------------------
// Player name → UUID resolver (batched, cached per run)
// ---------------------------------------------------------------------------

const playerCache = new Map<string, string>()

async function resolvePlayerIds(
  supabase: AnySupabase,
  names: string[]
): Promise<void> {
  const missing = Array.from(new Set(names)).filter((n) => !playerCache.has(n))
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

function getPlayerId(name: string): string {
  const id = playerCache.get(name)
  if (!id) throw new Error(`Player not found in DB: "${name}"`)
  return id
}

// ---------------------------------------------------------------------------
// Match slug derivation from Cricsheet info block
// ---------------------------------------------------------------------------

function deriveCricsheetSlug(info: Record<string, unknown>): string | null {
  const teams = info.teams as string[] | undefined
  if (!teams || teams.length < 2) return null

  const matchNumber = info.match_number ?? info.match_type_number
  const dates = info.dates as string[] | undefined
  if (!dates || dates.length === 0) return null

  const slugify = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

  const date = new Date(dates[0])
  const day = date.getDate()
  const mon = date.toLocaleString("en-US", { month: "short" }).toLowerCase()

  const numPart = matchNumber
    ? `${matchNumber}-match`
    : info.event && typeof (info.event as Record<string, unknown>).match_number === "number"
      ? `${(info.event as Record<string, unknown>).match_number}-match`
      : "match"

  return `${slugify(teams[0])}-vs-${slugify(teams[1])}-${numPart}-${day}-${mon}`
}

// ---------------------------------------------------------------------------
// Core ingestion for one file
// ---------------------------------------------------------------------------

interface IngestionResult {
  file: string
  status: "success" | "skipped" | "failed"
  deliveriesInserted: number
  reason?: string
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
    return { file: fileName, status: "failed", deliveriesInserted: 0, reason: "Invalid JSON" }
  }

  if (!raw.innings || raw.innings.length === 0) {
    return { file: fileName, status: "skipped", deliveriesInserted: 0, reason: "No innings data" }
  }

  // Resolve match by slug
  const slug = deriveCricsheetSlug(raw.info)
  if (!slug) {
    return { file: fileName, status: "failed", deliveriesInserted: 0, reason: "Cannot derive match slug from info block" }
  }

  const { data: matchRow, error: matchErr } = await supabase
    .from("matches")
    .select("id")
    .eq("slug", slug)
    .single()

  if (matchErr || !matchRow) {
    return { file: fileName, status: "failed", deliveriesInserted: 0, reason: `Match not found for slug: ${slug}` }
  }

  const matchId: string = matchRow.id

  // Fetch innings rows for this match
  const { data: inningsRows, error: innErr } = await supabase
    .from("innings")
    .select("id, innings_number, batting_team_id")
    .eq("match_id", matchId)
    .order("innings_number")

  if (innErr || !inningsRows || inningsRows.length === 0) {
    return { file: fileName, status: "failed", deliveriesInserted: 0, reason: "No innings rows in DB for this match" }
  }

  // Resolve team name → innings mapping
  // Cricsheet uses team names; we need to map to our innings rows by order
  const teamToInnings = new Map<string, { id: string; innings_number: number }>()

  // Fetch team names for this match
  const { data: matchTeams } = await supabase
    .from("matches")
    .select(`
      team_a:teams!team_a_id(id, name),
      team_b:teams!team_b_id(id, name)
    `)
    .eq("id", matchId)
    .single()

  if (!matchTeams) {
    return { file: fileName, status: "failed", deliveriesInserted: 0, reason: "Cannot resolve team names" }
  }

  const teamA = matchTeams.team_a as unknown as { id: string; name: string }
  const teamB = matchTeams.team_b as unknown as { id: string; name: string }

  for (const inn of inningsRows) {
    if (inn.batting_team_id === teamA.id) {
      teamToInnings.set(teamA.name, { id: inn.id, innings_number: inn.innings_number })
    } else if (inn.batting_team_id === teamB.id) {
      teamToInnings.set(teamB.name, { id: inn.id, innings_number: inn.innings_number })
    }
  }

  // Collect all player names first for batch resolution
  const allPlayerNames = new Set<string>()
  for (const csInnings of raw.innings) {
    if (!csInnings.overs) continue
    for (const over of csInnings.overs) {
      for (const del of over.deliveries) {
        allPlayerNames.add(del.batter)
        allPlayerNames.add(del.bowler)
        allPlayerNames.add(del.non_striker)
      }
    }
  }

  try {
    await resolvePlayerIds(supabase, Array.from(allPlayerNames))
  } catch (e) {
    return { file: fileName, status: "failed", deliveriesInserted: 0, reason: (e as Error).message }
  }

  // Build delivery rows
  const rows: Record<string, unknown>[] = []
  const dataVersion = raw.meta?.data_version ?? null
  const revision = raw.meta?.revision ?? null

  for (const csInnings of raw.innings) {
    const inningsInfo = teamToInnings.get(csInnings.team)
    if (!inningsInfo) {
      // Super over innings or team name mismatch — try matching by innings order
      // For super overs (innings 3/4), match by position in the array
      const csIndex = raw.innings.indexOf(csInnings)
      const matchingInningsRow = inningsRows[csIndex]
      if (!matchingInningsRow) {
        console.warn(`  [WARN] No innings row for team "${csInnings.team}" (index ${csIndex}), skipping`)
        continue
      }
      // Use the positional match
      const fallbackInfo = { id: matchingInningsRow.id, innings_number: matchingInningsRow.innings_number }
      if (!csInnings.overs) continue
      for (const over of csInnings.overs) {
        for (let di = 0; di < over.deliveries.length; di++) {
          const del = over.deliveries[di]
          rows.push(buildDeliveryRow(
            matchId, fallbackInfo.id, fallbackInfo.innings_number,
            over.over, di, del, dataVersion, revision
          ))
        }
      }
      continue
    }

    if (!csInnings.overs) continue
    for (const over of csInnings.overs) {
      for (let di = 0; di < over.deliveries.length; di++) {
        const del = over.deliveries[di]
        rows.push(buildDeliveryRow(
          matchId, inningsInfo.id, inningsInfo.innings_number,
          over.over, di, del, dataVersion, revision
        ))
      }
    }
  }

  if (rows.length === 0) {
    return { file: fileName, status: "skipped", deliveriesInserted: 0, reason: "No deliveries found" }
  }

  if (dryRun) {
    return { file: fileName, status: "success", deliveriesInserted: rows.length, reason: "DRY RUN — no rows written" }
  }

  // Batch upsert in chunks of 500
  const BATCH_SIZE = 500
  let totalUpserted = 0

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE)
    const { error: upsertErr } = await supabase
      .from("deliveries")
      .upsert(batch, {
        onConflict: "innings_id,over_number,delivery_number",
        ignoreDuplicates: false,
      })

    if (upsertErr) {
      return {
        file: fileName,
        status: "failed",
        deliveriesInserted: totalUpserted,
        reason: `Upsert failed at batch ${Math.floor(i / BATCH_SIZE) + 1}: ${upsertErr.message}`,
      }
    }
    totalUpserted += batch.length
  }

  return { file: fileName, status: "success", deliveriesInserted: totalUpserted }
}

function buildDeliveryRow(
  matchId: string,
  inningsId: string,
  inningsNumber: number,
  overNumber: number,
  deliveryIndex: number,
  del: CricsheetDelivery,
  dataVersion: string | null,
  revision: number | null
): Record<string, unknown> {
  const actualDelivery = `${overNumber}.${deliveryIndex + 1}`

  return {
    match_id: matchId,
    innings_id: inningsId,
    innings_number: inningsNumber,
    over_number: overNumber,
    delivery_number: deliveryIndex,
    actual_delivery: actualDelivery,
    batter_id: getPlayerId(del.batter),
    non_striker_id: getPlayerId(del.non_striker),
    bowler_id: getPlayerId(del.bowler),
    batter_runs: del.runs.batter,
    extras_runs: del.runs.extras,
    total_runs: del.runs.total,
    non_boundary: del.runs.non_boundary ?? null,
    runs: del.runs,
    extras: del.extras ?? null,
    wickets: del.wickets ?? null,
    replacements: del.replacements ?? null,
    review: del.review ?? null,
    raw_delivery: del,
    cricsheet_data_version: dataVersion,
    source_revision: revision,
    updated_at: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------

async function main() {
  // Load .env.local if dotenv is available, otherwise rely on environment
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
        const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "")
        if (!process.env[key]) {
          process.env[key] = value
        }
      }
    }
  } catch {
    // .env.local parsing is best-effort
  }

  const args = process.argv.slice(2)
  const dryRun = args.includes("--dry-run")
  const files = args.filter((a) => !a.startsWith("--"))

  if (files.length === 0) {
    console.error("Usage: npx tsx lib/ingestion/ingest-deliveries.ts <file.json> [--dry-run]")
    process.exit(1)
  }

  const supabase = getSupabase()
  const results: IngestionResult[] = []

  for (const filePath of files) {
    const resolved = path.resolve(filePath)
    if (!fs.existsSync(resolved)) {
      results.push({ file: filePath, status: "failed", deliveriesInserted: 0, reason: "File not found" })
      continue
    }

    console.log(`Processing: ${path.basename(resolved)}...`)
    const result = await ingestFile(supabase, resolved, dryRun)
    results.push(result)

    const icon = result.status === "success" ? "OK" : result.status === "skipped" ? "SKIP" : "FAIL"
    console.log(`  [${icon}] ${result.deliveriesInserted} deliveries${result.reason ? ` — ${result.reason}` : ""}`)
  }

  // Summary
  const success = results.filter((r) => r.status === "success").length
  const skipped = results.filter((r) => r.status === "skipped").length
  const failed = results.filter((r) => r.status === "failed").length
  const totalDeliveries = results.reduce((s, r) => s + r.deliveriesInserted, 0)

  console.log(`\nDone. ${success} success, ${skipped} skipped, ${failed} failed. ${totalDeliveries} total deliveries.`)

  if (failed > 0) process.exit(1)
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
