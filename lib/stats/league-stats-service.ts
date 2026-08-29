import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/** Tournament-wide headline numbers for a season (highest/lowest total, top score, best figures...). */
export const LeagueStatsService = {
  refresh: (db: SupabaseClient, seasonId: string) =>
    callRefreshFn(db, "refresh_league_season_statistics", { p_season_id: seasonId }),

  refreshForMatch: (db: SupabaseClient, ctx: MatchContext) =>
    LeagueStatsService.refresh(db, ctx.seasonId),
}
