import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import * as fs from "node:fs"
import * as path from "node:path"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnySupabase = SupabaseClient<any, any, any>

// ─── Environment ─────────────────────────────────────────────────────────

export function loadEnv(): void {
  try {
    const dotenvPath = path.resolve(process.cwd(), ".env.local")
    if (fs.existsSync(dotenvPath)) {
      const content = fs.readFileSync(dotenvPath, "utf-8")
      for (const line of content.split("\n")) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const eq = trimmed.indexOf("=")
        if (eq === -1) continue
        const key = trimmed.slice(0, eq).trim()
        const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
        if (!process.env[key]) process.env[key] = val
      }
    }
  } catch { /* best-effort */ }
}

export function getSupabase(): AnySupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  return createClient(url, key, { auth: { persistSession: false } })
}

// ─── Cricsheet JSON Types ────────────────────────────────────────────────

export interface CricsheetRuns {
  batter: number
  extras: number
  total: number
  non_boundary?: boolean
}

export interface CricsheetWicket {
  kind: string
  player_out: string
  fielders?: Array<{ name: string; substitute?: boolean }>
}

export interface CricsheetDelivery {
  batter: string
  bowler: string
  non_striker: string
  runs: CricsheetRuns
  extras?: Record<string, number>
  wickets?: CricsheetWicket[]
  replacements?: Record<string, unknown>
  review?: Record<string, unknown>
}

export interface CricsheetOver {
  over: number
  deliveries: CricsheetDelivery[]
}

export interface CricsheetInnings {
  team: string
  overs?: CricsheetOver[]
  super_over?: boolean
  target?: { runs?: number; overs?: number }
}

export interface CricsheetOutcome {
  winner?: string
  by?: { runs?: number; wickets?: number }
  result?: string
  method?: string
  eliminator?: string
}

export interface CricsheetToss {
  winner: string
  decision: string
}

export interface CricsheetOfficials {
  umpires?: string[]
  tv_umpires?: string[]
  match_referees?: string[]
  reserve_umpires?: string[]
}

export interface CricsheetEvent {
  name?: string
  match_number?: number
  group?: string
  stage?: string
}

export interface CricsheetInfo {
  teams?: string[]
  dates?: string[]
  event?: CricsheetEvent
  match_number?: number
  match_type_number?: number
  season?: string
  gender?: string
  match_type?: string
  overs?: number
  venue?: string
  city?: string
  toss?: CricsheetToss
  outcome?: CricsheetOutcome
  player_of_match?: string[]
  players?: Record<string, string[]>
  officials?: CricsheetOfficials
  registry?: { people?: Record<string, { unique_id?: number }> }
  [key: string]: unknown
}

export interface CricsheetJSON {
  meta: { data_version?: string; revision?: number; created?: string }
  info: CricsheetInfo
  innings?: CricsheetInnings[]
}

// ─── Utilities ───────────────────────────────────────────────────────────

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

export function readCricsheetFile(filePath: string): CricsheetJSON | null {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"))
  } catch {
    return null
  }
}

export function resolveFiles(args: string[]): string[] {
  return args
    .filter((a) => !a.startsWith("--"))
    .map((f) => path.resolve(f))
    .filter((f) => fs.existsSync(f))
}

// ─── Logger ──────────────────────────────────────────────────────────────

export const log = {
  info: (msg: string) => console.log(`  [INFO] ${msg}`),
  warn: (msg: string) => console.warn(`  [WARN] ${msg}`),
  error: (msg: string) => console.error(`  [FAIL] ${msg}`),
  ok: (msg: string) => console.log(`  [ OK ] ${msg}`),
  section: (msg: string) =>
    console.log(`\n${"=".repeat(60)}\n  ${msg}\n${"=".repeat(60)}`),
}

// ─── Team Name Aliases ───────────────────────────────────────────────────
// Cricsheet uses historical names; DB uses current names.

const TEAM_ALIASES: Record<string, string> = {
  "royal challengers bangalore": "royal challengers bengaluru",
  "kings xi punjab": "punjab kings",
  "delhi daredevils": "delhi capitals",
  "rising pune supergiant": "rising pune supergiant",
  "rising pune supergiants": "rising pune supergiant",
  "sharjah warriors": "sharjah warriorz",
}

// ─── Player Identity Conflict ───────────────────────────────────────────

export interface PlayerIdentityConflict {
  type: "id_name_mismatch" | "name_id_mismatch"
  incomingName: string
  incomingCricsheetId: number
  existingPlayerId: string
  existingPlayerName: string
  existingCricsheetId?: number
}

// ─── Entity Cache ────────────────────────────────────────────────────────

export function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/[''`.]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export function wordOverlap(a: string, b: string): number {
  const wa = new Set(a.split(/\s+/))
  const wb = new Set(b.split(/\s+/))
  let overlap = 0
  for (const w of wa) if (wb.has(w)) overlap++
  return overlap / Math.max(wa.size, wb.size)
}

interface TeamEntry {
  id: string
  slug: string
  short_name: string
  name: string
}
interface PlayerEntry { id: string; slug: string; full_name: string; cricsheet_id?: number }
interface VenueEntry { id: string; slug: string; name: string }
interface LeagueEntry { id: string; slug: string; short_name: string; name: string }
interface SeasonEntry { id: string; slug: string; league_id: string }

export class EntityCache {
  teams = new Map<string, TeamEntry>()
  players = new Map<string, PlayerEntry>()
  playersByCricsheetId = new Map<number, PlayerEntry>()
  venues = new Map<string, VenueEntry>()
  leagues = new Map<string, LeagueEntry>()
  seasons = new Map<string, SeasonEntry>()

  async loadAll(db: AnySupabase): Promise<void> {
    const [t, p, v, l, s] = await Promise.all([
      db.from("teams").select("id, slug, name, short_name"),
      db.from("players").select("id, slug, full_name, cricsheet_id"),
      db.from("venues").select("id, slug, name"),
      db.from("leagues").select("id, slug, name, short_name"),
      db.from("seasons").select("id, slug, label, league_id"),
    ])
    if (t.error) throw new Error(`Team load: ${t.error.message}`)
    if (p.error) throw new Error(`Player load: ${p.error.message}`)
    if (v.error) throw new Error(`Venue load: ${v.error.message}`)
    if (l.error) throw new Error(`League load: ${l.error.message}`)
    if (s.error) throw new Error(`Season load: ${s.error.message}`)

    for (const row of t.data ?? [])
      this.teams.set(normalize(row.name), {
        id: row.id, slug: row.slug, short_name: row.short_name, name: row.name,
      })
    for (const row of p.data ?? []) {
      const entry: PlayerEntry = {
        id: row.id, slug: row.slug, full_name: row.full_name,
        cricsheet_id: row.cricsheet_id ?? undefined,
      }
      this.players.set(normalize(row.full_name), entry)
      if (row.cricsheet_id) this.playersByCricsheetId.set(row.cricsheet_id, entry)
    }
    for (const row of v.data ?? [])
      this.venues.set(normalize(row.name), {
        id: row.id, slug: row.slug, name: row.name,
      })
    for (const row of l.data ?? [])
      this.leagues.set(normalize(row.name), {
        id: row.id, slug: row.slug, short_name: row.short_name ?? row.slug, name: row.name,
      })
    for (const row of s.data ?? [])
      this.seasons.set(`${row.league_id}:${row.slug}`, {
        id: row.id, slug: row.slug, league_id: row.league_id,
      })
  }

  // ─── Resolvers ───

  resolveTeam(name: string): TeamEntry | null {
    let norm = normalize(name)
    if (TEAM_ALIASES[norm]) norm = TEAM_ALIASES[norm]
    const exact = this.teams.get(norm)
    if (exact) return exact
    // word-overlap fuzzy match
    let best: TeamEntry | null = null
    let bestScore = 0
    for (const [key, val] of this.teams) {
      const score = wordOverlap(norm, key)
      if (score > bestScore && score > 0.5) {
        bestScore = score
        best = val
      }
    }
    return best
  }

  resolvePlayer(name: string): PlayerEntry | null {
    return this.players.get(normalize(name)) ?? null
  }

  resolvePlayerByCricsheetId(cricsheetId: number): PlayerEntry | null {
    return this.playersByCricsheetId.get(cricsheetId) ?? null
  }

  /**
   * Safe player resolution with identity conflict detection.
   * Returns { player, conflict } where conflict is set if an identity mismatch was detected.
   */
  resolvePlayerSafe(
    name: string,
    cricsheetId: number | undefined,
  ): { player: PlayerEntry | null; conflict: PlayerIdentityConflict | null } {
    const normName = normalize(name)

    if (cricsheetId != null) {
      const byId = this.playersByCricsheetId.get(cricsheetId)
      if (byId) {
        const existingNorm = normalize(byId.full_name)
        if (existingNorm === normName || wordOverlap(existingNorm, normName) >= 0.5) {
          return { player: byId, conflict: null }
        }
        return {
          player: null,
          conflict: {
            type: "id_name_mismatch",
            incomingName: name,
            incomingCricsheetId: cricsheetId,
            existingPlayerId: byId.id,
            existingPlayerName: byId.full_name,
            existingCricsheetId: byId.cricsheet_id,
          },
        }
      }

      const byName = this.players.get(normName)
      if (byName) {
        if (byName.cricsheet_id != null && byName.cricsheet_id !== cricsheetId) {
          return {
            player: null,
            conflict: {
              type: "name_id_mismatch",
              incomingName: name,
              incomingCricsheetId: cricsheetId,
              existingPlayerId: byName.id,
              existingPlayerName: byName.full_name,
              existingCricsheetId: byName.cricsheet_id,
            },
          }
        }
        return { player: byName, conflict: null }
      }

      return { player: null, conflict: null }
    }

    return { player: this.players.get(normName) ?? null, conflict: null }
  }

  resolveVenue(name: string): VenueEntry | null {
    const norm = normalize(name)
    const exact = this.venues.get(norm)
    if (exact) return exact
    let best: VenueEntry | null = null
    let bestScore = 0
    for (const [key, val] of this.venues) {
      const score = wordOverlap(norm, key)
      if (score > bestScore && score > 0.5) {
        bestScore = score
        best = val
      }
    }
    return best
  }

  resolveLeague(name: string): LeagueEntry | null {
    const norm = normalize(name)
    const exact = this.leagues.get(norm)
    if (exact) return exact
    for (const [key, val] of this.leagues) {
      if (key.includes(norm) || norm.includes(key)) return val
    }
    let best: LeagueEntry | null = null
    let bestScore = 0
    for (const [key, val] of this.leagues) {
      const score = wordOverlap(norm, key)
      if (score > bestScore && score > 0.5) {
        bestScore = score
        best = val
      }
    }
    return best
  }

  resolveSeason(leagueId: string, slug: string): SeasonEntry | null {
    return this.seasons.get(`${leagueId}:${slug}`) ?? null
  }

  // ─── Registration (after upsert) ───

  registerTeam(entry: TeamEntry): void {
    this.teams.set(normalize(entry.name), entry)
  }
  registerPlayer(entry: PlayerEntry): void {
    this.players.set(normalize(entry.full_name), entry)
    if (entry.cricsheet_id) this.playersByCricsheetId.set(entry.cricsheet_id, entry)
  }
  registerVenue(entry: VenueEntry): void {
    this.venues.set(normalize(entry.name), entry)
  }
  registerLeague(entry: LeagueEntry): void {
    this.leagues.set(normalize(entry.name), entry)
  }
  registerSeason(entry: SeasonEntry): void {
    this.seasons.set(`${entry.league_id}:${entry.slug}`, entry)
  }
}

// ─── Match Slug Generation ───────────────────────────────────────────────
// Produces SEO-friendly slugs matching existing format:
//   ipl-2026-match-1-kkr-vs-mi

export function deriveMatchSlug(
  leagueShort: string,
  season: string,
  matchNumber: number | string | null,
  teamAShort: string,
  teamBShort: string,
  matchDate: string,
): string {
  const ls = slugify(leagueShort)
  const ss = slugify(season)
  const ta = slugify(teamAShort)
  const tb = slugify(teamBShort)

  if (matchNumber != null) {
    const num = typeof matchNumber === "string"
      ? matchNumber.replace(/\D/g, "")
      : String(matchNumber)
    return `${ls}-${ss}-match-${num}-${ta}-vs-${tb}`
  }

  // No match number — use date as disambiguator
  const d = new Date(matchDate)
  const day = d.getUTCDate()
  const mon = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toLowerCase()
  return `${ls}-${ss}-${ta}-vs-${tb}-${day}-${mon}`
}

// ─── Format Mapping ──────────────────────────────────────────────────────

export function mapFormat(cricsheetType: string | undefined, ballsPerOver?: number): "T20" | "ODI" | "100b" {
  if (ballsPerOver === 5) return "100b"
  if (!cricsheetType) return "T20"
  const t = cricsheetType.toUpperCase()
  if (t === "ODI" || t === "ODM") return "ODI"
  return "T20"
}

// ─── Competition Type ────────────────────────────────────────────────────

export function inferCompetitionType(eventName: string | undefined): "league" | "bilateral_series" | "tournament" {
  if (!eventName) return "tournament"
  const lower = eventName.toLowerCase()
  if (lower.includes("premier league") || lower.includes("ipl") ||
      lower.includes("bbl") || lower.includes("psl") || lower.includes("cpl") ||
      lower.includes("major league cricket") || lower.includes("the hundred"))
    return "league"
  if (lower.includes("series") || lower.includes("tour") || lower.includes("tri"))
    return "bilateral_series"
  return "tournament"
}

// ─── Dismissal type mapping ──────────────────────────────────────────────

const DISMISSAL_MAP: Record<string, string> = {
  bowled: "bowled",
  caught: "caught",
  "caught and bowled": "caught",
  lbw: "lbw",
  "run out": "run_out",
  stumped: "stumped",
  "hit wicket": "hit_wicket",
  "retired hurt": "retired_hurt",
  "retired out": "retired_out",
  "retired not out": "retired_not_out",
  "obstructing the field": "obstructing_the_field",
  "timed out": "timed_out",
}

export function mapDismissal(kind: string): string | null {
  return DISMISSAL_MAP[kind.toLowerCase()] ?? null
}

// Dismissals that credit the bowler
const BOWLER_CREDIT_DISMISSALS = new Set([
  "bowled", "caught", "caught and bowled", "lbw", "stumped", "hit wicket",
])

export function isBowlerCreditDismissal(kind: string): boolean {
  return BOWLER_CREDIT_DISMISSALS.has(kind.toLowerCase())
}
