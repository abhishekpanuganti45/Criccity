import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface ScorecardMatch {
  id: string
  slug: string | null
  match_date: string
  match_time: string | null
  format: string
  stage: string | null
  match_number: string | null
  status: string
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  toss_winner: { id: string; short_name: string } | null
  toss_decision: string | null
  venue: { name: string; city: string | null; slug: string; country: string | null; capacity: string | null; image_url: string | null } | null
  team_a: { id: string; name: string; short_name: string; logo_url: string | null; slug: string }
  team_b: { id: string; name: string; short_name: string; logo_url: string | null; slug: string }
  winner: { id: string; name: string; short_name: string } | null
  player_of_match: { id: string; full_name: string } | null
  league: { name: string; short_name: string | null; slug: string } | null
  season: { label: string } | null
  umpire_1: string | null
  umpire_2: string | null
  third_umpire: string | null
  referee: string | null
  reserve_umpire: string | null
}

export interface ScorecardInnings {
  id: string
  innings_number: number
  batting_team_id: string
  bowling_team_id: string
  total_runs: number
  total_wickets: number
  total_balls: number
  byes: number
  leg_byes: number
  wides: number
  no_balls: number
  total_overs_display: string | null
  is_super_over: boolean
}

export interface BattingEntry {
  id: string
  innings_id: string
  batting_position: number
  runs: number
  balls_faced: number
  fours: number
  sixes: number
  is_not_out: boolean
  dismissal_type: string | null
  strike_rate: number | null
  player: { id: string; full_name: string }
  dismissal_bowler: { id: string; full_name: string } | null
  dismissal_fielder: { id: string; full_name: string } | null
}

export interface BowlingEntry {
  id: string
  innings_id: string
  balls_bowled: number
  maidens: number
  runs_conceded: number
  wickets: number
  overs_display: string | null
  economy: number | null
  player: { id: string; full_name: string }
}

export const getMatchForScorecard = unstable_cache(
  async (matchSlug: string): Promise<ScorecardMatch | null> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        id, slug, match_date, match_time, format, stage, match_number, status,
        win_by_runs, win_by_wickets, result_type, toss_decision,
        umpire_1, umpire_2, third_umpire, referee, reserve_umpire,
        toss_winner:teams!toss_winner_id(id, short_name),
        venue:venues!venue_id(name, city, slug, country, capacity, image_url),
        team_a:teams!team_a_id(id, name, short_name, logo_url, slug),
        team_b:teams!team_b_id(id, name, short_name, logo_url, slug),
        winner:teams!winner_id(id, name, short_name),
        player_of_match:players!player_of_match_id(id, full_name),
        league:leagues!league_id(name, short_name, slug),
        season:seasons!season_id(label)
      `)
      .eq("slug", matchSlug)
      .single()
    return (data as unknown as ScorecardMatch) ?? null
  },
  ["scorecard-match"],
  { revalidate: 86400 }
)

export const getScorecardInnings = unstable_cache(
  async (matchId: string): Promise<ScorecardInnings[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("innings")
      .select("id, innings_number, batting_team_id, bowling_team_id, total_runs, total_wickets, total_balls, byes, leg_byes, wides, no_balls, total_overs_display, is_super_over")
      .eq("match_id", matchId)
      .order("innings_number")
    return (data ?? []) as ScorecardInnings[]
  },
  ["scorecard-innings"],
  { revalidate: 86400 }
)

export const getBattingEntries = unstable_cache(
  async (inningsIds: string[]): Promise<BattingEntry[]> => {
    if (inningsIds.length === 0) return []
    const supabase = createServerClient()
    const { data } = await supabase
      .from("innings_batting_entries")
      .select(`
        id, innings_id, batting_position, runs, balls_faced, fours, sixes,
        is_not_out, dismissal_type, strike_rate,
        player:players!player_id(id, full_name),
        dismissal_bowler:players!dismissal_bowler_id(id, full_name),
        dismissal_fielder:players!dismissal_fielder_id(id, full_name)
      `)
      .in("innings_id", inningsIds)
      .order("batting_position")
    return (data ?? []) as unknown as BattingEntry[]
  },
  ["scorecard-batting"],
  { revalidate: 86400 }
)

export const getBowlingEntries = unstable_cache(
  async (inningsIds: string[]): Promise<BowlingEntry[]> => {
    if (inningsIds.length === 0) return []
    const supabase = createServerClient()
    const { data } = await supabase
      .from("innings_bowling_entries")
      .select(`
        id, innings_id, balls_bowled, maidens, runs_conceded, wickets,
        overs_display, economy,
        player:players!player_id(id, full_name)
      `)
      .in("innings_id", inningsIds)
      .order("id")
    return (data ?? []) as unknown as BowlingEntry[]
  },
  ["scorecard-bowling"],
  { revalidate: 86400 }
)

export interface MatchPlayer {
  id: string
  team_id: string
  playing_order: number | null
  is_captain: boolean
  is_wicketkeeper: boolean
  player: { id: string; full_name: string }
}

export const getMatchPlayers = unstable_cache(
  async (matchId: string): Promise<MatchPlayer[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("match_players")
      .select(`
        id, team_id, playing_order, is_captain, is_wicketkeeper,
        player:players!player_id(id, full_name)
      `)
      .eq("match_id", matchId)
      .order("playing_order", { ascending: true, nullsFirst: false })
    return (data ?? []) as unknown as MatchPlayer[]
  },
  ["match-players"],
  { revalidate: 86400 }
)
