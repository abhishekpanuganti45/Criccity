import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/**
 * Player stats, split by scope. Each method is independently callable —
 * e.g. `PlayerStatsService.Season.batting(db, seasonId, playerId)` to
 * re-run just one player's season batting line while debugging.
 */
export const PlayerStatsService = {
  Season: {
    batting: (db: SupabaseClient, seasonId: string, playerId: string) =>
      callRefreshFn(db, "refresh_player_batting_stats", { p_season_id: seasonId, p_player_id: playerId }),
    bowling: (db: SupabaseClient, seasonId: string, playerId: string) =>
      callRefreshFn(db, "refresh_player_bowling_stats", { p_season_id: seasonId, p_player_id: playerId }),
  },

  League: {
    batting: (db: SupabaseClient, leagueId: string, playerId: string) =>
      callRefreshFn(db, "refresh_player_league_batting_stats", { p_league_id: leagueId, p_player_id: playerId }),
    bowling: (db: SupabaseClient, leagueId: string, playerId: string) =>
      callRefreshFn(db, "refresh_player_league_bowling_stats", { p_league_id: leagueId, p_player_id: playerId }),
  },

  Career: {
    batting: (db: SupabaseClient, playerId: string) =>
      callRefreshFn(db, "refresh_player_career_batting_stats", { p_player_id: playerId }),
    bowling: (db: SupabaseClient, playerId: string) =>
      callRefreshFn(db, "refresh_player_career_bowling_stats", { p_player_id: playerId }),
  },

  async refreshForMatch(db: SupabaseClient, ctx: MatchContext): Promise<void> {
    for (const playerId of ctx.battingPlayerIds) {
      await PlayerStatsService.Season.batting(db, ctx.seasonId, playerId)
      await PlayerStatsService.League.batting(db, ctx.leagueId, playerId)
      await PlayerStatsService.Career.batting(db, playerId)
    }
    for (const playerId of ctx.bowlingPlayerIds) {
      await PlayerStatsService.Season.bowling(db, ctx.seasonId, playerId)
      await PlayerStatsService.League.bowling(db, ctx.leagueId, playerId)
      await PlayerStatsService.Career.bowling(db, playerId)
    }
  },
}
