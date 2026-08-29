import type { SupabaseClient } from "@supabase/supabase-js"
import { callRefreshFn } from "./rpc"
import type { MatchContext } from "./match-context"

/** Venue characteristics — avg scores, toss/bat-first/chase win %, aggregated across every league played there. */
export const VenueStatsService = {
  refresh: (db: SupabaseClient, venueId: string) =>
    callRefreshFn(db, "refresh_venue_statistics", { p_venue_id: venueId }),

  async refreshForMatch(db: SupabaseClient, ctx: MatchContext): Promise<void> {
    if (ctx.venueId) {
      await VenueStatsService.refresh(db, ctx.venueId)
    }
  },
}
