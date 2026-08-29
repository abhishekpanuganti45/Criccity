import type { SupabaseClient } from "@supabase/supabase-js"

/** Everything the individual stat services need to know about one match. */
export interface MatchContext {
  matchId: string
  seasonId: string
  leagueId: string
  venueId: string | null
  teamAId: string
  teamBId: string
  /** Distinct players with a batting entry in this match. */
  battingPlayerIds: string[]
  /** Distinct players with a bowling entry in this match. */
  bowlingPlayerIds: string[]
}

export async function getMatchContext(db: SupabaseClient, matchId: string): Promise<MatchContext> {
  const { data: match, error: matchError } = await db
    .from("matches")
    .select("id, season_id, league_id, venue_id, team_a_id, team_b_id")
    .eq("id", matchId)
    .single()

  if (matchError || !match) {
    throw new Error(`Match ${matchId} not found: ${matchError?.message ?? "no row"}`)
  }

  const { data: inningsRows, error: inningsError } = await db
    .from("innings")
    .select("id")
    .eq("match_id", matchId)

  if (inningsError) {
    throw new Error(`Could not load innings for match ${matchId}: ${inningsError.message}`)
  }

  const inningsIds = (inningsRows ?? []).map((row) => row.id as string)

  const [{ data: battingRows, error: battingError }, { data: bowlingRows, error: bowlingError }] =
    await Promise.all([
      db.from("innings_batting_entries").select("player_id").in("innings_id", inningsIds),
      db.from("innings_bowling_entries").select("player_id").in("innings_id", inningsIds),
    ])

  if (battingError) throw new Error(`Could not load batting entries: ${battingError.message}`)
  if (bowlingError) throw new Error(`Could not load bowling entries: ${bowlingError.message}`)

  return {
    matchId,
    seasonId: match.season_id,
    leagueId: match.league_id,
    venueId: match.venue_id,
    teamAId: match.team_a_id,
    teamBId: match.team_b_id,
    battingPlayerIds: [...new Set((battingRows ?? []).map((row) => row.player_id as string))],
    bowlingPlayerIds: [...new Set((bowlingRows ?? []).map((row) => row.player_id as string))],
  }
}
