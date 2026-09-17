/**
 * Run StatsService for all completed matches that have scorecard entries.
 *
 * Usage:
 *   npx tsx lib/ingestion/refresh-all-stats.ts [--dry-run] [--match-id <uuid>] [--league <slug>]
 *
 * Phases 17-19: Derives all aggregate statistics, records, and league history
 * from the raw scorecard data via existing PL/pgSQL refresh functions.
 */

import { loadEnv, getSupabase, log } from "./shared"
import { StatsService } from "../stats/stats-service"

async function main() {
  loadEnv()
  const args = process.argv.slice(2)
  const dryRun = args.includes("--dry-run")
  const matchIdIdx = args.indexOf("--match-id")
  const specificMatchId = matchIdIdx >= 0 ? args[matchIdIdx + 1] : null
  const leagueIdx = args.indexOf("--league")
  const leagueSlug = leagueIdx >= 0 ? args[leagueIdx + 1] : null

  const db = getSupabase()

  log.section(`Refresh All Stats${dryRun ? " [DRY RUN]" : ""}${leagueSlug ? ` [league=${leagueSlug}]` : ""}`)

  // If filtering by league, resolve season IDs first
  let seasonIds: string[] | null = null
  if (leagueSlug) {
    const { data: league } = await db.from("leagues").select("id").eq("slug", leagueSlug).single()
    if (!league) {
      log.error(`League not found: ${leagueSlug}`)
      process.exit(1)
    }
    const { data: seasons } = await db.from("seasons").select("id").eq("league_id", league.id)
    seasonIds = seasons?.map((s) => s.id) ?? []
    log.info(`Found ${seasonIds.length} seasons for ${leagueSlug}`)
  }

  // Find matches that have batting entries (i.e., scorecards are populated)
  let matchQuery = db.from("matches").select("id, slug, match_number, status")

  if (specificMatchId) {
    matchQuery = matchQuery.eq("id", specificMatchId)
  } else if (seasonIds) {
    matchQuery = matchQuery.in("season_id", seasonIds)
  }

  const { data: matches, error } = await matchQuery.order("match_date")

  if (error) {
    log.error(`Fetch matches: ${error.message}`)
    process.exit(1)
  }

  let processed = 0
  let failed = 0
  let skipped = 0

  for (const match of matches ?? []) {
    // Check if this match has batting entries
    const { count } = await db
      .from("innings_batting_entries")
      .select("id", { count: "exact", head: true })
      .in(
        "innings_id",
        (await db.from("innings").select("id").eq("match_id", match.id)).data?.map((r) => r.id) ?? [],
      )

    if (!count || count === 0) {
      skipped++
      continue
    }

    const label = match.slug ?? `match-${match.match_number ?? match.id.slice(0, 8)}`

    if (dryRun) {
      log.info(`[DRY] Would refresh stats for: ${label} (${count} batting entries)`)
      processed++
      continue
    }

    try {
      log.info(`Refreshing stats for: ${label}`)
      await StatsService.runForMatch(db, match.id)
      log.ok(`Stats refreshed: ${label}`)
      processed++
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      log.error(`Stats failed for ${label}: ${msg}`)
      failed++
    }
  }

  log.section("STATS REFRESH SUMMARY")
  console.log(`  Matches processed: ${processed}`)
  console.log(`  Matches failed:    ${failed}`)
  console.log(`  Matches skipped:   ${skipped} (no scorecard data)`)
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
