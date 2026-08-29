import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/** Per-match summary — run rate, extras, boundaries, best partnership. Powers the match page directly. */
export const MatchStatisticsService = {
  refresh: (db: SupabaseClient, matchId: string) =>
    callRefreshFn(db, "refresh_match_statistics", { p_match_id: matchId }),

  refreshForMatch: (db: SupabaseClient, ctx: MatchContext) =>
    MatchStatisticsService.refresh(db, ctx.matchId),
}
