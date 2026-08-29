import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/** Team-level batting/bowling extremes for a season (highest/lowest total, sixes, run rate...). */
export const TeamStatsService = {
  refresh: (db: SupabaseClient, seasonId: string, teamId: string) =>
    callRefreshFn(db, "refresh_team_season_statistics", { p_season_id: seasonId, p_team_id: teamId }),

  async refreshForMatch(db: SupabaseClient, ctx: MatchContext): Promise<void> {
    await TeamStatsService.refresh(db, ctx.seasonId, ctx.teamAId)
    await TeamStatsService.refresh(db, ctx.seasonId, ctx.teamBId)
  },
}
