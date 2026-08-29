import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/** Standings — played/won/lost/points/NRR, plus re-ranking the whole table. */
export const PointsTableService = {
  refresh: (db: SupabaseClient, seasonId: string, teamId: string) =>
    callRefreshFn(db, "refresh_team_points", { p_season_id: seasonId, p_team_id: teamId }),

  async refreshForMatch(db: SupabaseClient, ctx: MatchContext): Promise<void> {
    await PointsTableService.refresh(db, ctx.seasonId, ctx.teamAId)
    await PointsTableService.refresh(db, ctx.seasonId, ctx.teamBId)
  },
}
