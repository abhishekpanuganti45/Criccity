/**
 * Cross-check validation for ingested data.
 *
 * Usage:
 *   npx tsx lib/ingestion/validate-data.ts
 *
 * Phase 16: Validates referential integrity, data consistency, and
 * completeness across all tables. Reports warnings/errors but never
 * modifies data.
 */

import { loadEnv, getSupabase, log, type AnySupabase } from "./shared"

interface ValidationResult {
  check: string
  status: "PASS" | "WARN" | "FAIL"
  detail: string
}

const results: ValidationResult[] = []

function pass(check: string, detail: string) {
  results.push({ check, status: "PASS", detail })
}
function warn(check: string, detail: string) {
  results.push({ check, status: "WARN", detail })
}
function fail(check: string, detail: string) {
  results.push({ check, status: "FAIL", detail })
}

async function count(db: AnySupabase, table: string): Promise<number> {
  const { count: c } = await db.from(table).select("id", { count: "exact", head: true })
  return c ?? 0
}

// ─── Checks ──────────────────────────────────────────────────────────────

async function checkOrphanInnings(db: AnySupabase) {
  const { data } = await db
    .from("innings")
    .select("id, match_id")
    .is("match_id", null)

  if (data && data.length > 0) {
    fail("Orphan innings", `${data.length} innings with no match_id`)
  } else {
    pass("Orphan innings", "All innings have a match_id")
  }
}

async function checkOrphanDeliveries(db: AnySupabase) {
  const { count: delCount } = await db
    .from("deliveries")
    .select("id", { count: "exact", head: true })

  if (!delCount || delCount === 0) {
    warn("Deliveries", "No deliveries in database")
    return
  }

  pass("Deliveries exist", `${delCount} deliveries found`)
}

async function checkMatchesHaveInnings(db: AnySupabase) {
  const { data: matches } = await db
    .from("matches")
    .select("id, slug, status")
    .eq("status", "completed")

  if (!matches || matches.length === 0) {
    warn("Completed matches", "No completed matches found")
    return
  }

  let missing = 0
  for (const m of matches) {
    const { count: c } = await db
      .from("innings")
      .select("id", { count: "exact", head: true })
      .eq("match_id", m.id)

    if (!c || c === 0) {
      missing++
      warn("Match without innings", `${m.slug ?? m.id} has no innings`)
    }
  }

  if (missing === 0) {
    pass("All completed matches have innings", `${matches.length} matches checked`)
  }
}

async function checkInningsHaveDeliveries(db: AnySupabase) {
  const { data: innings } = await db
    .from("innings")
    .select("id, match_id, innings_number")

  if (!innings || innings.length === 0) return

  let missing = 0
  for (const inn of innings) {
    const { count: c } = await db
      .from("deliveries")
      .select("id", { count: "exact", head: true })
      .eq("innings_id", inn.id)

    if (!c || c === 0) missing++
  }

  if (missing > 0) {
    warn("Innings without deliveries", `${missing}/${innings.length} innings have no deliveries`)
  } else {
    pass("All innings have deliveries", `${innings.length} innings checked`)
  }
}

async function checkBattingEntriesExist(db: AnySupabase) {
  const c = await count(db, "innings_batting_entries")
  if (c === 0) {
    warn("Batting entries", "No batting scorecard entries found")
  } else {
    pass("Batting entries", `${c} entries found`)
  }
}

async function checkBowlingEntriesExist(db: AnySupabase) {
  const c = await count(db, "innings_bowling_entries")
  if (c === 0) {
    warn("Bowling entries", "No bowling scorecard entries found")
  } else {
    pass("Bowling entries", `${c} entries found`)
  }
}

async function checkSeasonTeamsMatchTeams(db: AnySupabase) {
  const { data: st } = await db.from("season_teams").select("team_id")
  const { data: teams } = await db.from("teams").select("id")

  if (!st || !teams) return

  const teamIds = new Set(teams.map((t) => t.id))
  const orphans = st.filter((s) => !teamIds.has(s.team_id))

  if (orphans.length > 0) {
    fail("Season teams FK", `${orphans.length} season_teams reference missing teams`)
  } else {
    pass("Season teams FK", "All season_teams reference valid teams")
  }
}

async function checkMatchPlayersExist(db: AnySupabase) {
  const c = await count(db, "match_players")
  if (c === 0) {
    warn("Match players", "No match_players rows — run ingestion first")
  } else {
    pass("Match players", `${c} match_player rows found`)
  }
}

async function checkDuplicateSlugs(db: AnySupabase) {
  for (const table of ["teams", "players", "venues", "leagues"] as const) {
    const { data } = await db.from(table).select("slug")
    if (!data) continue
    const slugs = data.map((r) => r.slug)
    const dups = slugs.filter((s, i) => slugs.indexOf(s) !== i)
    if (dups.length > 0) {
      fail(`Duplicate ${table} slugs`, `${[...new Set(dups)].join(", ")}`)
    } else {
      pass(`${table} slugs unique`, `${slugs.length} slugs, all unique`)
    }
  }
}

async function checkPlayerCricsheetIds(db: AnySupabase) {
  const { data: players } = await db.from("players").select("id, cricsheet_id")
  if (!players || players.length === 0) return

  const withId = players.filter((p) => p.cricsheet_id != null).length
  const withoutId = players.length - withId

  if (withoutId > 0) {
    warn("Player cricsheet_id coverage", `${withId}/${players.length} have cricsheet_id (${withoutId} missing)`)
  } else {
    pass("Player cricsheet_id coverage", `All ${players.length} players have cricsheet_id`)
  }
}

async function checkSuperOverInnings(db: AnySupabase) {
  const { data: soInnings } = await db
    .from("innings")
    .select("id, match_id, innings_number, is_super_over")
    .eq("is_super_over", true)

  if (soInnings && soInnings.length > 0) {
    pass("Super over innings", `${soInnings.length} super over innings recorded`)
  } else {
    pass("Super over innings", "No super over innings (may be expected)")
  }
}

async function checkIngestionLog(db: AnySupabase) {
  const { data: logs } = await db
    .from("ingestion_log")
    .select("id, status")

  if (!logs || logs.length === 0) {
    warn("Ingestion log", "No ingestion log entries")
    return
  }

  const completed = logs.filter((l) => l.status === "completed").length
  const failed = logs.filter((l) => l.status === "failed").length

  if (failed > 0) {
    warn("Ingestion log", `${completed} completed, ${failed} failed out of ${logs.length}`)
  } else {
    pass("Ingestion log", `${completed} files ingested successfully`)
  }
}

async function checkTableCounts(db: AnySupabase) {
  const tables = [
    "leagues", "venues", "teams", "players", "seasons",
    "season_teams", "season_squads", "matches", "match_players",
    "innings", "deliveries", "innings_batting_entries", "innings_bowling_entries",
    "player_season_batting_stats", "player_season_bowling_stats",
    "team_season_statistics", "league_season_statistics",
    "venue_statistics", "match_statistics",
    "batting_records", "bowling_records", "team_records", "venue_records",
    "season_points_table",
    "match_substitutions", "ingestion_log",
  ]

  log.section("TABLE COUNTS")
  for (const t of tables) {
    const c = await count(db, t)
    const pad = t.padEnd(35)
    console.log(`  ${pad} ${c}`)
  }
}

// ─── Main ────────────────────────────────────────────────────────────────

async function main() {
  loadEnv()
  const db = getSupabase()

  log.section("DATA VALIDATION")

  await checkOrphanInnings(db)
  await checkOrphanDeliveries(db)
  await checkMatchesHaveInnings(db)
  await checkInningsHaveDeliveries(db)
  await checkBattingEntriesExist(db)
  await checkBowlingEntriesExist(db)
  await checkSeasonTeamsMatchTeams(db)
  await checkMatchPlayersExist(db)
  await checkDuplicateSlugs(db)
  await checkPlayerCricsheetIds(db)
  await checkSuperOverInnings(db)
  await checkIngestionLog(db)
  await checkTableCounts(db)

  // ── Summary ──
  log.section("VALIDATION SUMMARY")
  const passes = results.filter((r) => r.status === "PASS").length
  const warns = results.filter((r) => r.status === "WARN").length
  const fails = results.filter((r) => r.status === "FAIL").length

  for (const r of results) {
    const icon = r.status === "PASS" ? "[ OK ]" : r.status === "WARN" ? "[WARN]" : "[FAIL]"
    console.log(`  ${icon} ${r.check}: ${r.detail}`)
  }

  console.log(`\n  Total: ${passes} passed, ${warns} warnings, ${fails} failures`)

  if (fails > 0) process.exit(1)
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
