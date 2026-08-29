import type { SupabaseClient } from "@supabase/supabase-js"
import { getMatchContext } from "./match-context"
import { PlayerStatsService } from "./player-stats-service"
import { TeamStatsService } from "./team-stats-service"
import { PointsTableService } from "./points-table-service"
import { LeagueStatsService } from "./league-stats-service"
import { VenueStatsService } from "./venue-stats-service"
import { RecordsService } from "./records-service"
import { MatchStatisticsService } from "./match-statistics-service"

/**
 * Top-level Stats Service. Call this once after a scorecard upload:
 *
 *   await StatsService.runForMatch(db, matchId)
 *
 * It fans out to the named sub-services below, then records a stats_jobs
 * row (running -> completed | failed) so "Purple Cap is wrong" has a direct
 * answer: did the job run for this match, did it fail, how long did it take.
 *
 * Each sub-service is independently callable and independently testable —
 * if a bug turns up in just Orange Cap, call
 *   PlayerStatsService.Season.batting(db, seasonId, playerId)
 * directly to re-run only that piece, without touching points table, venue
 * stats, or anything else.
 */
export const StatsService = {
  async runForMatch(db: SupabaseClient, matchId: string): Promise<void> {
    const startedAt = Date.now()

    const { data: job, error: jobError } = await db
      .from("stats_jobs")
      .insert({ match_id: matchId, status: "running" })
      .select("id")
      .single()

    if (jobError || !job) {
      throw new Error(`Could not create stats_jobs row for match ${matchId}: ${jobError?.message}`)
    }

    try {
      const ctx = await getMatchContext(db, matchId)

      await PlayerStatsService.refreshForMatch(db, ctx)
      await TeamStatsService.refreshForMatch(db, ctx)
      await PointsTableService.refreshForMatch(db, ctx)
      await LeagueStatsService.refreshForMatch(db, ctx)
      await VenueStatsService.refreshForMatch(db, ctx)
      await RecordsService.refreshForMatch(db, ctx)
      await MatchStatisticsService.refreshForMatch(db, ctx)

      await db
        .from("stats_jobs")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
          duration_ms: Date.now() - startedAt,
        })
        .eq("id", job.id)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      await db
        .from("stats_jobs")
        .update({
          status: "failed",
          completed_at: new Date().toISOString(),
          duration_ms: Date.now() - startedAt,
          error_message: message,
        })
        .eq("id", job.id)
      throw err
    }
  },
}
