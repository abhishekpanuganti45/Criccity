import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface H2HMatch {
  id: string
  match_date: string
  match_time: string | null
  format: string
  stage: string | null
  match_number: string | null
  status: string
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  toss_winner_id: string | null
  venue: { name: string; city: string | null; slug: string } | null
  team_a: { id: string; name: string; short_name: string; logo_url: string | null }
  team_b: { id: string; name: string; short_name: string; logo_url: string | null }
  winner: { id: string; name: string; short_name: string } | null
  league: { name: string; short_name: string | null; slug: string } | null
  season: { label: string } | null
  player_of_match: { full_name: string } | null
}

export interface H2HInningsRow {
  match_id: string
  innings_number: number
  batting_team_id: string
  total_runs: number
  total_wickets: number
  total_overs_display: string | null
  is_super_over?: boolean
}

export interface H2HStats {
  totalMatches: number
  teamAWins: number
  teamBWins: number
  noResult: number
  teamAHighest: string | null
  teamBHighest: string | null
  teamALowest: string | null
  teamBLowest: string | null
}

const H2H_MATCH_SELECT = `
  id, match_date, match_time, format, stage, match_number, status,
  win_by_runs, win_by_wickets, result_type, toss_winner_id,
  venue:venues!venue_id(name, city, slug),
  team_a:teams!team_a_id(id, name, short_name, logo_url),
  team_b:teams!team_b_id(id, name, short_name, logo_url),
  winner:teams!winner_id(id, name, short_name),
  league:leagues!league_id(name, short_name, slug),
  season:seasons!season_id(label),
  player_of_match:players!player_of_match_id(full_name)
` as const

export const getH2HMatches = unstable_cache(
  async (teamAId: string, teamBId: string): Promise<H2HMatch[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(H2H_MATCH_SELECT)
      .eq("status", "completed")
      .or(
        `and(team_a_id.eq.${teamAId},team_b_id.eq.${teamBId}),and(team_a_id.eq.${teamBId},team_b_id.eq.${teamAId})`
      )
      .order("match_date", { ascending: false })
    return (data ?? []) as unknown as H2HMatch[]
  },
  ["h2h-matches"],
  { revalidate: 43200 }
)

export const getLeagueH2HMatches = unstable_cache(
  async (leagueId: string, teamAId: string, teamBId: string): Promise<H2HMatch[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(H2H_MATCH_SELECT)
      .eq("status", "completed")
      .eq("league_id", leagueId)
      .or(
        `and(team_a_id.eq.${teamAId},team_b_id.eq.${teamBId}),and(team_a_id.eq.${teamBId},team_b_id.eq.${teamAId})`
      )
      .order("match_date", { ascending: false })
    return (data ?? []) as unknown as H2HMatch[]
  },
  ["league-h2h-matches"],
  { revalidate: 43200 }
)

export interface LeagueH2HSummary {
  teamA: { id: string; name: string; short_name: string; logo_url: string | null; slug: string }
  teamB: { id: string; name: string; short_name: string; logo_url: string | null; slug: string }
  totalMatches: number
  teamAWins: number
  teamBWins: number
}

export const getLeagueAllMatchups = unstable_cache(
  async (leagueId: string): Promise<LeagueH2HSummary[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        team_a:teams!team_a_id(id, name, short_name, logo_url, slug),
        team_b:teams!team_b_id(id, name, short_name, logo_url, slug),
        winner_id
      `)
      .eq("league_id", leagueId)
      .eq("status", "completed")

    type Row = {
      team_a: { id: string; name: string; short_name: string; logo_url: string | null; slug: string }
      team_b: { id: string; name: string; short_name: string; logo_url: string | null; slug: string }
      winner_id: string | null
    }

    const rows = (data ?? []) as unknown as Row[]

    const pairMap = new Map<string, LeagueH2HSummary>()
    for (const r of rows) {
      const [first, second] = r.team_a.id < r.team_b.id
        ? [r.team_a, r.team_b]
        : [r.team_b, r.team_a]
      const key = `${first.id}_${second.id}`
      let entry = pairMap.get(key)
      if (!entry) {
        entry = { teamA: first, teamB: second, totalMatches: 0, teamAWins: 0, teamBWins: 0 }
        pairMap.set(key, entry)
      }
      entry.totalMatches++
      if (r.winner_id === first.id) entry.teamAWins++
      else if (r.winner_id === second.id) entry.teamBWins++
    }

    return Array.from(pairMap.values()).sort((a, b) => b.totalMatches - a.totalMatches)
  },
  ["league-all-matchups"],
  { revalidate: 86400 }
)

export const getH2HInnings = unstable_cache(
  async (matchIds: string[]): Promise<H2HInningsRow[]> => {
    if (matchIds.length === 0) return []
    const supabase = createServerClient()
    const { data } = await supabase
      .from("innings")
      .select("match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over")
      .in("match_id", matchIds)
    return (data ?? []) as H2HInningsRow[]
  },
  ["h2h-innings"],
  { revalidate: 43200 }
)

export function computeH2HStats(
  matches: H2HMatch[],
  innings: H2HInningsRow[],
  teamAId: string,
  teamBId: string
): H2HStats {
  let teamAWins = 0
  let teamBWins = 0
  let noResult = 0

  for (const m of matches) {
    if (m.winner?.id === teamAId) teamAWins++
    else if (m.winner?.id === teamBId) teamBWins++
    else noResult++
  }

  const teamAInnings = innings.filter((i) => i.batting_team_id === teamAId && !i.is_super_over)
  const teamBInnings = innings.filter((i) => i.batting_team_id === teamBId && !i.is_super_over)

  const formatScore = (runs: number, wickets: number) => `${runs}/${wickets}`

  let teamAHighest: string | null = null
  let teamALowest: string | null = null
  let teamBHighest: string | null = null
  let teamBLowest: string | null = null

  if (teamAInnings.length > 0) {
    const sorted = [...teamAInnings].sort((a, b) => b.total_runs - a.total_runs)
    teamAHighest = formatScore(sorted[0].total_runs, sorted[0].total_wickets)
    teamALowest = formatScore(sorted[sorted.length - 1].total_runs, sorted[sorted.length - 1].total_wickets)
  }
  if (teamBInnings.length > 0) {
    const sorted = [...teamBInnings].sort((a, b) => b.total_runs - a.total_runs)
    teamBHighest = formatScore(sorted[0].total_runs, sorted[0].total_wickets)
    teamBLowest = formatScore(sorted[sorted.length - 1].total_runs, sorted[sorted.length - 1].total_wickets)
  }

  return {
    totalMatches: matches.length,
    teamAWins,
    teamBWins,
    noResult,
    teamAHighest,
    teamBHighest,
    teamALowest,
    teamBLowest,
  }
}

export interface H2HAdditionalStats {
  teamAWinPct: string | null
  teamBWinPct: string | null
  last5: { winner: string | null; resultType: string | null }[]
  currentStreak: { teamName: string; count: number } | null
  biggestWinMargin: string | null
  closestMatch: string | null
  mostRecentDate: string | null
}

export function computeAdditionalStats(
  matches: H2HMatch[],
  teamAId: string,
  teamBId: string,
  teamAShortName: string,
  teamBShortName: string
): H2HAdditionalStats {
  const decided = matches.filter((m) => m.winner)
  const total = matches.length

  const teamAWinPct = total > 0
    ? ((matches.filter((m) => m.winner?.id === teamAId).length / total) * 100).toFixed(1)
    : null
  const teamBWinPct = total > 0
    ? ((matches.filter((m) => m.winner?.id === teamBId).length / total) * 100).toFixed(1)
    : null

  const last5 = matches.slice(0, 5).map((m) => ({
    winner: m.winner?.id === teamAId ? teamAShortName : m.winner?.id === teamBId ? teamBShortName : null,
    resultType: m.result_type,
  }))

  let currentStreak: H2HAdditionalStats["currentStreak"] = null
  if (decided.length > 0) {
    const firstWinner = decided[0].winner?.id
    if (firstWinner) {
      let count = 0
      for (const m of decided) {
        if (m.winner?.id === firstWinner) count++
        else break
      }
      currentStreak = {
        teamName: firstWinner === teamAId ? teamAShortName : teamBShortName,
        count,
      }
    }
  }

  let biggestWinMargin: string | null = null
  let biggestMarginValue = 0
  for (const m of decided) {
    if (m.win_by_runs && m.win_by_runs > biggestMarginValue) {
      biggestMarginValue = m.win_by_runs
      biggestWinMargin = `${m.winner?.short_name} by ${m.win_by_runs} runs`
    }
    if (m.win_by_wickets && m.win_by_wickets > 0) {
      if (m.win_by_runs && m.win_by_runs > biggestMarginValue) {
        // already handled
      } else if (!biggestWinMargin || m.win_by_runs === null) {
        // For wicket wins, higher wickets = bigger win
        if (m.win_by_wickets > biggestMarginValue) {
          biggestMarginValue = m.win_by_wickets
          biggestWinMargin = `${m.winner?.short_name} by ${m.win_by_wickets} wickets`
        }
      }
    }
  }

  let closestMatch: string | null = null
  let closestValue = Infinity
  for (const m of decided) {
    if (m.win_by_runs && m.win_by_runs > 0 && m.win_by_runs < closestValue) {
      closestValue = m.win_by_runs
      closestMatch = `${m.winner?.short_name} by ${m.win_by_runs} run${m.win_by_runs === 1 ? "" : "s"}`
    }
    if (m.win_by_wickets && m.win_by_wickets === 1 && 1 < closestValue) {
      closestValue = 1
      closestMatch = `${m.winner?.short_name} by 1 wicket`
    }
  }

  const mostRecentDate = matches.length > 0 ? matches[0].match_date : null

  return {
    teamAWinPct,
    teamBWinPct,
    last5,
    currentStreak,
    biggestWinMargin,
    closestMatch,
    mostRecentDate,
  }
}
