import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/** Typed records (batting/bowling/team/venue) — upserted only when this match's figures beat the current holder. */
export const RecordsService = {
  refresh: (db: SupabaseClient, matchId: string) =>
    callRefreshFn(db, "refresh_match_records", { p_match_id: matchId }),

  refreshForMatch: (db: SupabaseClient, ctx: MatchContext) =>
    RecordsService.refresh(db, ctx.matchId),
}
