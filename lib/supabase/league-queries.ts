import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface LeagueRow {
  id: string
  slug: string
  name: string
  short_name: string | null
  competition_type: string
  format: string
  description: string | null
  logo_url: string | null
  country: string | null
  administrator: string | null
  founded: string | null
  official_website: string | null
  accent_color: string | null
  background_image_url: string | null
  status: string
}

export interface SeasonRow {
  id: string
  slug: string
  label: string
  start_date: string | null
  end_date: string | null
  is_current: boolean
  number_of_teams: number | null
  current_champion_id: string | null
  status: string
}

export interface MatchRow {
  id: string
  slug: string | null
  match_number: string | null
  stage: string | null
  match_date: string
  match_time: string | null
  format: string
  status: string
  toss_decision: string | null
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  venue: { name: string; city: string | null } | null
  team_a: { id: string; name: string; short_name: string; logo_url: string | null }
  team_b: { id: string; name: string; short_name: string; logo_url: string | null }
  winner: { id: string; name: string; short_name: string } | null
  player_of_match: { full_name: string } | null
}

export interface PointsRow {
  position: number | null
  played: number
  won: number
  lost: number
  tied: number
  no_result: number
  points: number
  bonus_points: number
  net_run_rate: number
  team: { id: string; name: string; short_name: string; logo_url: string | null }
}

export interface BattingStatRow {
  runs: number
  matches: number
  innings: number
  strike_rate: number | null
  average: number | null
  player: { id: string; full_name: string; slug: string }
  team: { short_name: string; logo_url: string | null } | null
}

export interface BowlingStatRow {
  wickets: number
  matches: number
  innings: number
  economy: number | null
  average: number | null
  player: { id: string; full_name: string; slug: string }
  team: { short_name: string; logo_url: string | null } | null
}

export interface TeamRow {
  id: string
  name: string
  short_name: string
  logo_url: string | null
  slug: string
  primary_color: string | null
  secondary_color: string | null
  city: string | null
  country: string | null
}

export interface VenueRow {
  id: string
  name: string
  city: string | null
  country: string | null
  capacity: string | null
  image_url: string | null
  slug: string
}

export interface NewsRow {
  id: string
  slug: string
  title: string
  summary: string | null
  cover_image_url: string | null
  category: string | null
  author: string | null
  published_at: string | null
}

export const getAllLeagues = unstable_cache(
  async () => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("leagues")
      .select("*")
      .eq("status", "active")
      .order("name")
      .returns<LeagueRow[]>()
    return data ?? []
  },
  ["all-leagues"],
  { revalidate: 86400 }
)

export const getLeagueBySlug = unstable_cache(
  async (slug: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("leagues")
      .select("*")
      .eq("slug", slug)
      .single<LeagueRow>()
    return data
  },
  ["league-by-slug"],
  { revalidate: 86400 }
)

export const getLeagueSeasons = unstable_cache(
  async (leagueId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("seasons")
      .select("id, slug, label, start_date, end_date, is_current, number_of_teams, current_champion_id, status")
      .eq("league_id", leagueId)
    const rows = (data ?? []) as SeasonRow[]
    rows.sort((a, b) => {
      const da = a.start_date ?? a.slug
      const db = b.start_date ?? b.slug
      return da > db ? -1 : da < db ? 1 : 0
    })
    return rows
  },
  ["league-seasons"],
  { revalidate: 86400 }
)

export const getSeasonMatches = unstable_cache(
  async (
    seasonId: string,
    status: "upcoming" | "completed",
    limit = 6
  ) => {
    const supabase = createServerClient()
    const query = supabase
      .from("matches")
      .select(`
        id, slug, match_number, stage, match_date, match_time, format, status,
        toss_decision, win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        player_of_match:players!player_of_match_id(full_name)
      `)
      .eq("season_id", seasonId)
      .eq("status", status)
      .limit(limit)

    if (status === "upcoming") {
      query.order("match_date", { ascending: true })
    } else {
      query.order("match_date", { ascending: false })
    }

    const { data } = await query
    return (data ?? []) as unknown as MatchRow[]
  },
  ["season-matches"],
  { revalidate: 21600 }
)

export const getSeasonInnings = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { data: matches } = await supabase
      .from("matches")
      .select("id")
      .eq("season_id", seasonId)
      .eq("status", "completed")
    const matchIds = (matches ?? []).map((m) => (m as { id: string }).id)
    if (matchIds.length === 0) return []
    const { data } = await supabase
      .from("innings")
      .select("match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over")
      .in("match_id", matchIds)
    return data ?? []
  },
  ["season-innings"],
  { revalidate: 21600 }
)

export const getPointsTable = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_points_table")
      .select(`
        position, played, won, lost, tied, no_result, points, bonus_points, net_run_rate,
        team:teams!team_id(id, name, short_name, logo_url)
      `)
      .eq("season_id", seasonId)
      .order("position", { ascending: true })
    return (data ?? []) as unknown as PointsRow[]
  },
  ["points-table"],
  { revalidate: 21600 }
)

export interface PointsConfig {
  win_points: number
  loss_points: number
  tie_points: number
  no_result_points: number
  bonus_enabled: boolean
  bonus_points: number
  bonus_condition: string | null
  tiebreakers: string[]
  playoff_qualification_spots: number
}

export const getSeasonPointsConfig = unstable_cache(
  async (seasonId: string, leagueId: string): Promise<PointsConfig | null> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_points_config")
      .select("win_points, loss_points, tie_points, no_result_points, bonus_enabled, bonus_points, bonus_condition, tiebreakers, playoff_qualification_spots")
      .or(`season_id.eq.${seasonId},and(league_id.eq.${leagueId},season_id.is.null)`)
      .order("season_id", { ascending: false, nullsFirst: false })
      .limit(1)
    return (data?.[0] as unknown as PointsConfig) ?? null
  },
  ["season-points-config"],
  { revalidate: 86400 }
)

export const getMostRunsEntries = unstable_cache(
  async (seasonId: string, limit = 5) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("player_season_batting_stats")
      .select(`
        runs, matches, innings, strike_rate, average,
        player:players!player_id(id, full_name, slug),
        team:teams!team_id(short_name, logo_url)
      `)
      .eq("season_id", seasonId)
      .order("runs", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as BattingStatRow[]
  },
  ["most-runs"],
  { revalidate: 21600 }
)
export const getOrangeCapEntries = getMostRunsEntries

export const getMostWicketsEntries = unstable_cache(
  async (seasonId: string, limit = 5) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("player_season_bowling_stats")
      .select(`
        wickets, matches, innings, economy, average,
        player:players!player_id(id, full_name, slug),
        team:teams!team_id(short_name, logo_url)
      `)
      .eq("season_id", seasonId)
      .order("wickets", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as BowlingStatRow[]
  },
  ["most-wickets"],
  { revalidate: 21600 }
)
export const getPurpleCapEntries = getMostWicketsEntries

export const getSeasonTeams = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_teams")
      .select("team:teams!team_id(id, name, short_name, logo_url, slug, primary_color, secondary_color, city, country)")
      .eq("season_id", seasonId)
    return (data ?? []).map((row) => (row as unknown as { team: TeamRow }).team)
  },
  ["season-teams"],
  { revalidate: 86400 }
)

export const getAllLeagueTeams = unstable_cache(
  async (leagueId: string): Promise<TeamRow[]> => {
    const supabase = createServerClient()
    const { data: seasons } = await supabase
      .from("seasons")
      .select("id")
      .eq("league_id", leagueId)
    const seasonIds = ((seasons ?? []) as { id: string }[]).map((s) => s.id)
    if (seasonIds.length === 0) return []
    const { data } = await supabase
      .from("season_teams")
      .select("team:teams!team_id(id, name, short_name, logo_url, slug, primary_color, secondary_color, city, country)")
      .in("season_id", seasonIds)
    const teamMap = new Map<string, TeamRow>()
    for (const row of (data ?? []) as unknown as { team: TeamRow }[]) {
      if (!teamMap.has(row.team.id)) teamMap.set(row.team.id, row.team)
    }
    return Array.from(teamMap.values()).sort((a, b) => a.name.localeCompare(b.name))
  },
  ["all-league-teams"],
  { revalidate: 86400 }
)

export const getSeasonVenues = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select("venue:venues!venue_id(id, name, city, country, capacity, image_url, slug)")
      .eq("season_id", seasonId)
      .not("venue_id", "is", null)
    const venueMap = new Map<string, VenueRow>()
    for (const row of data ?? []) {
      const v = (row as unknown as { venue: VenueRow }).venue
      if (v && !venueMap.has(v.id)) venueMap.set(v.id, v)
    }
    return Array.from(venueMap.values())
  },
  ["season-venues"],
  { revalidate: 86400 }
)

export const getLeagueNews = unstable_cache(
  async (leagueId: string, seasonId: string | null, limit = 6) => {
    const supabase = createServerClient()
    let query = supabase
      .from("news_articles")
      .select("id, slug, title, summary, cover_image_url, category, author, published_at")
      .eq("league_id", leagueId)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit)

    if (seasonId) {
      query = query.eq("season_id", seasonId)
    }

    const { data } = await query
    return (data ?? []) as NewsRow[]
  },
  ["league-news"],
  { revalidate: 21600 }
)

export const getSeasonAllMatches = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        id, match_number, stage, match_date, match_time, format, status,
        toss_decision, win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        player_of_match:players!player_of_match_id(full_name)
      `)
      .eq("season_id", seasonId)
      .order("match_date", { ascending: true })
    return (data ?? []) as unknown as MatchRow[]
  },
  ["season-all-matches"],
  { revalidate: 21600 }
)

export interface InningsRow {
  match_id: string
  innings_number: number
  batting_team_id: string
  total_runs: number
  total_wickets: number
  total_overs_display: string | null
  is_super_over?: boolean
}

export const getCompletedMatchesWithInnings = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()

    const { data } = await supabase
      .from("matches")
      .select(`
        id, slug, match_number, stage, match_date, match_time, format, status,
        toss_decision, win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        player_of_match:players!player_of_match_id(full_name),
        innings(match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over)
      `)
      .eq("season_id", seasonId)
      .eq("status", "completed")
      .order("match_date", { ascending: false })

    type RowWithInnings = MatchRow & { innings: InningsRow[] }
    const rows = (data ?? []) as unknown as RowWithInnings[]

    const allInnings: InningsRow[] = []
    const matches: MatchRow[] = []
    for (const { innings, ...match } of rows) {
      matches.push(match)
      allInnings.push(...innings)
    }

    return { matches, innings: allInnings }
  },
  ["completed-matches-with-innings"],
  { revalidate: 21600 }
)

export const getSeasonMatchCount = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { count } = await supabase
      .from("matches")
      .select("id", { count: "exact", head: true })
      .eq("season_id", seasonId)
    return count ?? 0
  },
  ["season-match-count"],
  { revalidate: 21600 }
)

export const getSeasonPlayerCount = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()
    const { count } = await supabase
      .from("season_squads")
      .select("player_id", { count: "exact", head: true })
      .eq("season_id", seasonId)
    return count ?? 0
  },
  ["season-player-count"],
  { revalidate: 86400 }
)

export const getChampionTeam = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("teams")
      .select("name, short_name")
      .eq("id", teamId)
      .single()
    return data
  },
  ["champion-team"],
  { revalidate: 86400 }
)

export interface SeasonAggregateStats {
  totalRuns: number
  totalWickets: number
  totalSixes: number
  totalFours: number
  totalCenturies: number
  totalFifties: number
  highestScore: { value: number; playerName: string; teamShortName: string } | null
  bestBowling: { wickets: number; runs: number; playerName: string; teamShortName: string } | null
}

export const getSeasonAggregateStats = unstable_cache(
  async (seasonId: string): Promise<SeasonAggregateStats> => {
    const supabase = createServerClient()

    const [{ data: batRows }, { data: bowlRows }, { data: topBat }, { data: topBowl }] = await Promise.all([
    supabase
      .from("player_season_batting_stats")
      .select("runs, sixes, fours, hundreds, fifties")
      .eq("season_id", seasonId),
    supabase
      .from("player_season_bowling_stats")
      .select("wickets")
      .eq("season_id", seasonId),
    supabase
      .from("player_season_batting_stats")
      .select("high_score, player:players!player_id(full_name), team:teams!team_id(short_name)")
      .eq("season_id", seasonId)
      .order("high_score", { ascending: false })
      .limit(1),
    supabase
      .from("player_season_bowling_stats")
      .select("best_bowling_wickets, best_bowling_runs, player:players!player_id(full_name), team:teams!team_id(short_name)")
      .eq("season_id", seasonId)
      .order("best_bowling_wickets", { ascending: false })
      .limit(1),
  ])

  type BatAgg = { runs: number; sixes: number; fours: number; hundreds: number; fifties: number }
  type BowlAgg = { wickets: number }
  const bats = (batRows ?? []) as BatAgg[]
  const bowls = (bowlRows ?? []) as BowlAgg[]

  const totalRuns = bats.reduce((s, r) => s + (r.runs ?? 0), 0)
  const totalSixes = bats.reduce((s, r) => s + (r.sixes ?? 0), 0)
  const totalFours = bats.reduce((s, r) => s + (r.fours ?? 0), 0)
  const totalCenturies = bats.reduce((s, r) => s + (r.hundreds ?? 0), 0)
  const totalFifties = bats.reduce((s, r) => s + (r.fifties ?? 0), 0)
  const totalWickets = bowls.reduce((s, r) => s + (r.wickets ?? 0), 0)

  const hs = topBat?.[0] as { high_score: number; player: { full_name: string }; team: { short_name: string } } | undefined
  const bb = topBowl?.[0] as { best_bowling_wickets: number; best_bowling_runs: number; player: { full_name: string }; team: { short_name: string } } | undefined

  return {
    totalRuns,
    totalWickets,
    totalSixes,
    totalFours,
    totalCenturies,
    totalFifties,
    highestScore: hs ? { value: hs.high_score, playerName: hs.player.full_name, teamShortName: hs.team.short_name } : null,
    bestBowling: bb ? { wickets: bb.best_bowling_wickets, runs: bb.best_bowling_runs, playerName: bb.player.full_name, teamShortName: bb.team.short_name } : null,
  }
  },
  ["season-aggregate-stats"],
  { revalidate: 21600 }
)

export interface TournamentLeader {
  playerName: string
  teamShortName: string
  teamLogoUrl: string | null
  value: number | string
  label: string
}

export const getSeasonLeaders = unstable_cache(async (seasonId: string): Promise<TournamentLeader[]> => {
  const supabase = createServerClient()

  const [
    { data: mostSixes },
    { data: mostFours },
    { data: highestScore },
    { data: bestSR },
    { data: bestBowling },
    { data: bestEcon },
  ] = await Promise.all([
    supabase
      .from("player_season_batting_stats")
      .select("sixes, player:players!player_id(full_name), team:teams!team_id(short_name, logo_url)")
      .eq("season_id", seasonId).order("sixes", { ascending: false }).limit(1),
    supabase
      .from("player_season_batting_stats")
      .select("fours, player:players!player_id(full_name), team:teams!team_id(short_name, logo_url)")
      .eq("season_id", seasonId).order("fours", { ascending: false }).limit(1),
    supabase
      .from("player_season_batting_stats")
      .select("high_score, player:players!player_id(full_name), team:teams!team_id(short_name, logo_url)")
      .eq("season_id", seasonId).order("high_score", { ascending: false }).limit(1),
    supabase
      .from("player_season_batting_stats")
      .select("strike_rate, player:players!player_id(full_name), team:teams!team_id(short_name, logo_url)")
      .eq("season_id", seasonId).gte("innings", 2).order("strike_rate", { ascending: false }).limit(1),
    supabase
      .from("player_season_bowling_stats")
      .select("best_bowling_wickets, best_bowling_runs, player:players!player_id(full_name), team:teams!team_id(short_name, logo_url)")
      .eq("season_id", seasonId).order("best_bowling_wickets", { ascending: false }).limit(1),
    supabase
      .from("player_season_bowling_stats")
      .select("economy, player:players!player_id(full_name), team:teams!team_id(short_name, logo_url)")
      .eq("season_id", seasonId).gte("innings", 2).order("economy", { ascending: true }).limit(1),
  ])

  type PlayerRow = { player: { full_name: string }; team: { short_name: string; logo_url: string | null } }
  const leaders: TournamentLeader[] = []

  const ms = mostSixes?.[0] as (PlayerRow & { sixes: number }) | undefined
  if (ms) leaders.push({ playerName: ms.player.full_name, teamShortName: ms.team.short_name, teamLogoUrl: ms.team.logo_url, value: ms.sixes, label: "Most Sixes" })

  const mf = mostFours?.[0] as (PlayerRow & { fours: number }) | undefined
  if (mf) leaders.push({ playerName: mf.player.full_name, teamShortName: mf.team.short_name, teamLogoUrl: mf.team.logo_url, value: mf.fours, label: "Most Fours" })

  const hs2 = highestScore?.[0] as (PlayerRow & { high_score: number }) | undefined
  if (hs2) leaders.push({ playerName: hs2.player.full_name, teamShortName: hs2.team.short_name, teamLogoUrl: hs2.team.logo_url, value: hs2.high_score, label: "Highest Score" })

  const bbowl = bestBowling?.[0] as (PlayerRow & { best_bowling_wickets: number; best_bowling_runs: number }) | undefined
  if (bbowl) leaders.push({ playerName: bbowl.player.full_name, teamShortName: bbowl.team.short_name, teamLogoUrl: bbowl.team.logo_url, value: `${bbowl.best_bowling_wickets}/${bbowl.best_bowling_runs}`, label: "Best Bowling" })

  const bsr = bestSR?.[0] as (PlayerRow & { strike_rate: number }) | undefined
  if (bsr) leaders.push({ playerName: bsr.player.full_name, teamShortName: bsr.team.short_name, teamLogoUrl: bsr.team.logo_url, value: Number(bsr.strike_rate).toFixed(1), label: "Best Strike Rate" })

  const be = bestEcon?.[0] as (PlayerRow & { economy: number }) | undefined
  if (be) leaders.push({ playerName: be.player.full_name, teamShortName: be.team.short_name, teamLogoUrl: be.team.logo_url, value: Number(be.economy).toFixed(2), label: "Best Economy" })

  return leaders
}, ["season-leaders"], { revalidate: 21600 })

export const getFeaturedMatch = unstable_cache(
  async (seasonId: string) => {
    const supabase = createServerClient()

    const today = new Date().toISOString().split("T")[0]
    const { data: todayMatch } = await supabase
      .from("matches")
      .select(`
        id, slug, match_number, stage, match_date, match_time, format, status,
        toss_decision, win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        player_of_match:players!player_of_match_id(full_name)
      `)
      .eq("season_id", seasonId)
      .eq("match_date", today)
      .limit(1)

    let match = (todayMatch?.[0] ?? null) as unknown as MatchRow | null

    if (!match) {
      const { data: latest } = await supabase
        .from("matches")
        .select(`
          id, slug, match_number, stage, match_date, match_time, format, status,
          toss_decision, win_by_runs, win_by_wickets, result_type,
          venue:venues!venue_id(name, city),
          team_a:teams!team_a_id(id, name, short_name, logo_url),
          team_b:teams!team_b_id(id, name, short_name, logo_url),
          winner:teams!winner_id(id, name, short_name),
          player_of_match:players!player_of_match_id(full_name)
        `)
        .eq("season_id", seasonId)
        .eq("status", "completed")
        .order("match_date", { ascending: false })
        .limit(1)
      match = (latest?.[0] ?? null) as unknown as MatchRow | null
    }

    if (!match) return null

    const { data: innings } = await supabase
      .from("innings")
      .select("match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over")
      .eq("match_id", match.id)

    return { match, innings: (innings ?? []) as unknown as InningsRow[] }
  },
  ["featured-match"],
  { revalidate: 21600 }
)

// ─── Stats page queries ─────────────────────────────────────────────

export interface StatLeaderRow {
  value: number | string
  player: { id: string; full_name: string; slug: string }
  team: { short_name: string; logo_url: string | null } | null
}

export interface BattingLeaderboardRow {
  runs: number
  matches: number
  innings: number
  balls_faced: number
  fours: number
  sixes: number
  not_outs: number
  high_score: number
  fifties: number
  hundreds: number
  average: number | null
  strike_rate: number | null
  player: { id: string; full_name: string; slug: string }
  team: { short_name: string; logo_url: string | null } | null
}

export interface BowlingLeaderboardRow {
  wickets: number
  matches: number
  innings: number
  balls_bowled: number
  runs_conceded: number
  best_bowling_wickets: number | null
  best_bowling_runs: number | null
  four_wicket_hauls: number
  five_wicket_hauls: number
  average: number | null
  economy: number | null
  player: { id: string; full_name: string; slug: string }
  team: { short_name: string; logo_url: string | null } | null
}

const BATTING_LEADERBOARD_SELECT = `
  runs, matches, innings, balls_faced, fours, sixes, not_outs, high_score, fifties, hundreds, average, strike_rate,
  player:players!player_id(id, full_name, slug),
  team:teams!team_id(short_name, logo_url)
` as const

const BOWLING_LEADERBOARD_SELECT = `
  wickets, matches, innings, balls_bowled, runs_conceded, best_bowling_wickets, best_bowling_runs,
  four_wicket_hauls, five_wicket_hauls, average, economy,
  player:players!player_id(id, full_name, slug),
  team:teams!team_id(short_name, logo_url)
` as const

import { STAT_QUALIFICATIONS } from "@/lib/stats/qualifications"

export type BattingStatKey = "mostRuns" | "mostSixes" | "mostFours" | "highestStrikeRate" | "mostFifties" | "mostHundreds" | "highestScore"
export type BowlingStatKey = "mostWickets" | "bestEconomy" | "bestFigures" | "mostFourWicketHauls" | "mostFiveWicketHauls" | "mostMaidens"

export interface SeasonStatLeaders {
  batting: Record<BattingStatKey, StatLeaderRow | null>
  bowling: Record<BowlingStatKey, StatLeaderRow | null>
}

export const getSeasonStatLeaders = unstable_cache(async (seasonId: string): Promise<SeasonStatLeaders> => {
  const supabase = createServerClient()
  const sel = `player:players!player_id(id, full_name, slug), team:teams!team_id(short_name, logo_url)`

  const [
    { data: mostRuns },
    { data: mostSixes },
    { data: mostFours },
    { data: bestSR },
    { data: mostFifties },
    { data: mostHundreds },
    { data: highestScore },
    { data: mostWickets },
    { data: bestEcon },
    { data: bestFigures },
    { data: most4wh },
    { data: most5wh },
  ] = await Promise.all([
    supabase.from("player_season_batting_stats").select(`runs, ${sel}`).eq("season_id", seasonId).order("runs", { ascending: false }).limit(1),
    supabase.from("player_season_batting_stats").select(`sixes, ${sel}`).eq("season_id", seasonId).order("sixes", { ascending: false }).limit(1),
    supabase.from("player_season_batting_stats").select(`fours, ${sel}`).eq("season_id", seasonId).order("fours", { ascending: false }).limit(1),
    supabase.from("player_season_batting_stats").select(`strike_rate, ${sel}`).eq("season_id", seasonId)
      .gte("innings", STAT_QUALIFICATIONS.highestStrikeRateMinInnings)
      .gte("balls_faced", STAT_QUALIFICATIONS.highestStrikeRateMinBalls)
      .order("strike_rate", { ascending: false }).limit(1),
    supabase.from("player_season_batting_stats").select(`fifties, ${sel}`).eq("season_id", seasonId).gt("fifties", 0).order("fifties", { ascending: false }).limit(1),
    supabase.from("player_season_batting_stats").select(`hundreds, ${sel}`).eq("season_id", seasonId).gt("hundreds", 0).order("hundreds", { ascending: false }).limit(1),
    supabase.from("player_season_batting_stats").select(`high_score, ${sel}`).eq("season_id", seasonId).order("high_score", { ascending: false }).limit(1),
    supabase.from("player_season_bowling_stats").select(`wickets, ${sel}`).eq("season_id", seasonId).order("wickets", { ascending: false }).limit(1),
    supabase.from("player_season_bowling_stats").select(`economy, ${sel}`).eq("season_id", seasonId)
      .gte("innings", STAT_QUALIFICATIONS.bestEconomyMinInnings)
      .gte("balls_bowled", STAT_QUALIFICATIONS.bestEconomyMinBalls)
      .order("economy", { ascending: true }).limit(1),
    supabase.from("player_season_bowling_stats").select(`best_bowling_wickets, best_bowling_runs, ${sel}`).eq("season_id", seasonId)
      .gt("best_bowling_wickets", 0)
      .order("best_bowling_wickets", { ascending: false }).limit(1),
    supabase.from("player_season_bowling_stats").select(`four_wicket_hauls, ${sel}`).eq("season_id", seasonId).gt("four_wicket_hauls", 0).order("four_wicket_hauls", { ascending: false }).limit(1),
    supabase.from("player_season_bowling_stats").select(`five_wicket_hauls, ${sel}`).eq("season_id", seasonId).gt("five_wicket_hauls", 0).order("five_wicket_hauls", { ascending: false }).limit(1),
  ])

  type PR = { player: StatLeaderRow["player"]; team: StatLeaderRow["team"] }
  function extract<T extends PR>(row: T | undefined, val: number | string | null): StatLeaderRow | null {
    if (!row || val === null || val === undefined) return null
    return { value: val, player: row.player, team: row.team }
  }

  const mr = mostRuns?.[0] as (PR & { runs: number }) | undefined
  const ms = mostSixes?.[0] as (PR & { sixes: number }) | undefined
  const mf = mostFours?.[0] as (PR & { fours: number }) | undefined
  const sr = bestSR?.[0] as (PR & { strike_rate: number }) | undefined
  const m50 = mostFifties?.[0] as (PR & { fifties: number }) | undefined
  const m100 = mostHundreds?.[0] as (PR & { hundreds: number }) | undefined
  const hs = highestScore?.[0] as (PR & { high_score: number }) | undefined
  const mw = mostWickets?.[0] as (PR & { wickets: number }) | undefined
  const be = bestEcon?.[0] as (PR & { economy: number }) | undefined
  const bf = bestFigures?.[0] as (PR & { best_bowling_wickets: number; best_bowling_runs: number }) | undefined
  const m4w = most4wh?.[0] as (PR & { four_wicket_hauls: number }) | undefined
  const m5w = most5wh?.[0] as (PR & { five_wicket_hauls: number }) | undefined

  // Maidens: aggregate from innings_bowling_entries scoped directly to this season's matches
  let topMaiden: StatLeaderRow | null = null
  const { data: seasonMatchIds } = await supabase
    .from("matches")
    .select("id")
    .eq("season_id", seasonId)
    .eq("status", "completed")
  const matchIds = (seasonMatchIds ?? []).map((m) => (m as { id: string }).id)
  if (matchIds.length > 0) {
    const { data: inningsIds } = await supabase
      .from("innings")
      .select("id")
      .in("match_id", matchIds)
    const iIds = (inningsIds ?? []).map((i) => (i as { id: string }).id)
    if (iIds.length > 0) {
      const { data: maidenAgg } = await supabase
        .from("innings_bowling_entries")
        .select(`maidens, player_id, player:players!player_id(id, full_name, slug)`)
        .in("innings_id", iIds)
        .gt("maidens", 0)

      if (maidenAgg && maidenAgg.length > 0) {
        const maidenMap = new Map<string, { total: number; player: StatLeaderRow["player"] }>()
        for (const row of maidenAgg as unknown as { maidens: number; player_id: string; player: StatLeaderRow["player"] }[]) {
          const existing = maidenMap.get(row.player_id)
          if (existing) {
            existing.total += row.maidens
          } else {
            maidenMap.set(row.player_id, { total: row.maidens, player: row.player })
          }
        }
        let best: { total: number; player: StatLeaderRow["player"] } | null = null
        for (const entry of maidenMap.values()) {
          if (!best || entry.total > best.total) best = entry
        }
        if (best && best.total > 0) {
          const { data: teamRow } = await supabase
            .from("player_season_bowling_stats")
            .select("team:teams!team_id(short_name, logo_url)")
            .eq("season_id", seasonId)
            .eq("player_id", best.player.id)
            .limit(1)
          const team = teamRow?.[0] ? (teamRow[0] as unknown as { team: StatLeaderRow["team"] }).team : null
          topMaiden = { value: best.total, player: best.player, team }
        }
      }
    }
  }

  return {
    batting: {
      mostRuns: extract(mr, mr?.runs ?? null),
      mostSixes: extract(ms, ms?.sixes ?? null),
      mostFours: extract(mf, mf?.fours ?? null),
      highestStrikeRate: sr ? extract(sr, Number(sr.strike_rate).toFixed(2)) : null,
      mostFifties: extract(m50, m50?.fifties ?? null),
      mostHundreds: extract(m100, m100?.hundreds ?? null),
      highestScore: extract(hs, hs?.high_score ?? null),
    },
    bowling: {
      mostWickets: extract(mw, mw?.wickets ?? null),
      bestEconomy: be ? extract(be, Number(be.economy).toFixed(2)) : null,
      bestFigures: bf ? extract(bf, `${bf.best_bowling_wickets}/${bf.best_bowling_runs}`) : null,
      mostFourWicketHauls: extract(m4w, m4w?.four_wicket_hauls ?? null),
      mostFiveWicketHauls: extract(m5w, m5w?.five_wicket_hauls ?? null),
      mostMaidens: topMaiden,
    },
  }
}, ["season-stat-leaders"], { revalidate: 21600 })

// ─── Full leaderboard queries ───────────────────────────────────────

export const getBattingLeaderboard = unstable_cache(
  async (
    seasonId: string,
    orderBy: string,
    ascending: boolean,
    limit = 25,
    filters?: { minInnings?: number; minBalls?: number; gtZero?: string }
  ): Promise<BattingLeaderboardRow[]> => {
    const supabase = createServerClient()
    let query = supabase
      .from("player_season_batting_stats")
      .select(BATTING_LEADERBOARD_SELECT)
      .eq("season_id", seasonId)

    if (filters?.minInnings) query = query.gte("innings", filters.minInnings)
    if (filters?.minBalls) query = query.gte("balls_faced", filters.minBalls)
    if (filters?.gtZero) query = query.gt(filters.gtZero, 0)

    const { data } = await query.order(orderBy, { ascending }).limit(limit)
    return (data ?? []) as unknown as BattingLeaderboardRow[]
  },
  ["batting-leaderboard"],
  { revalidate: 21600 }
)

export const getBowlingLeaderboard = unstable_cache(
  async (
    seasonId: string,
    orderBy: string,
    ascending: boolean,
    limit = 25,
    filters?: { minInnings?: number; minBalls?: number; gtZero?: string }
  ): Promise<BowlingLeaderboardRow[]> => {
    const supabase = createServerClient()
    let query = supabase
      .from("player_season_bowling_stats")
      .select(BOWLING_LEADERBOARD_SELECT)
      .eq("season_id", seasonId)

    if (filters?.minInnings) query = query.gte("innings", filters.minInnings)
    if (filters?.minBalls) query = query.gte("balls_bowled", filters.minBalls)
    if (filters?.gtZero) query = query.gt(filters.gtZero, 0)

    const { data } = await query.order(orderBy, { ascending }).limit(limit)
    return (data ?? []) as unknown as BowlingLeaderboardRow[]
  },
  ["bowling-leaderboard"],
  { revalidate: 21600 }
)

export const getMaidensLeaderboard = unstable_cache(async (seasonId: string, limit = 25) => {
  const supabase = createServerClient()

  const { data: seasonMatchIds } = await supabase
    .from("matches")
    .select("id")
    .eq("season_id", seasonId)
    .eq("status", "completed")
  const matchIds = (seasonMatchIds ?? []).map((m) => (m as { id: string }).id)
  if (matchIds.length === 0) return []

  const { data: inningsIds } = await supabase
    .from("innings")
    .select("id")
    .in("match_id", matchIds)
  const iIds = (inningsIds ?? []).map((i) => (i as { id: string }).id)
  if (iIds.length === 0) return []

  const { data: entries } = await supabase
    .from("innings_bowling_entries")
    .select(`maidens, player_id, player:players!player_id(id, full_name, slug)`)
    .in("innings_id", iIds)
    .gt("maidens", 0)

  if (!entries || entries.length === 0) return []

  type MaidenRow = { maidens: number; player_id: string; player: StatLeaderRow["player"] }
  const maidenMap = new Map<string, { total: number; player: StatLeaderRow["player"] }>()
  for (const row of entries as unknown as MaidenRow[]) {
    const existing = maidenMap.get(row.player_id)
    if (existing) {
      existing.total += row.maidens
    } else {
      maidenMap.set(row.player_id, { total: row.maidens, player: row.player })
    }
  }

  const sorted = Array.from(maidenMap.values()).sort((a, b) => b.total - a.total).slice(0, limit)

  const playerIds = sorted.map((s) => s.player.id)
  const { data: teamRows } = await supabase
    .from("player_season_bowling_stats")
    .select("player_id, team:teams!team_id(short_name, logo_url)")
    .eq("season_id", seasonId)
    .in("player_id", playerIds)

  type TeamLookup = { player_id: string; team: StatLeaderRow["team"] }
  const teamMap = new Map<string, StatLeaderRow["team"]>()
  for (const row of (teamRows ?? []) as unknown as TeamLookup[]) {
    teamMap.set(row.player_id, row.team)
  }

  return sorted.map((s) => ({
    maidens: s.total,
    player: s.player,
    team: teamMap.get(s.player.id) ?? null,
  }))
}, ["maidens-leaderboard"], { revalidate: 21600 })

// ─── Team detail page queries ──────────────────────────────────────

export interface TeamDetailRow {
  id: string
  name: string
  short_name: string
  slug: string
  logo_url: string | null
  home_venue_name: string | null
  city: string | null
  country: string | null
  primary_color: string | null
  secondary_color: string | null
}

export const getTeamBySlug = unstable_cache(
  async (slug: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("teams")
      .select("id, name, short_name, slug, logo_url, city, country, primary_color, secondary_color, home_venue:venues!home_venue_id(name)")
      .eq("slug", slug)
      .single()
    if (!data) return null
    const venueArr = data.home_venue
    const venueName = Array.isArray(venueArr) ? (venueArr[0]?.name as string | undefined) ?? null : null
    return {
      id: data.id as string,
      name: data.name as string,
      short_name: data.short_name as string,
      slug: data.slug as string,
      logo_url: data.logo_url as string | null,
      home_venue_name: venueName,
      city: data.city as string | null,
      country: data.country as string | null,
      primary_color: data.primary_color as string | null,
      secondary_color: data.secondary_color as string | null,
    } satisfies TeamDetailRow
  },
  ["team-by-slug"],
  { revalidate: 86400 }
)

export interface TeamStandingRow {
  position: number | null
  played: number
  won: number
  lost: number
  tied: number
  no_result: number
  points: number
  bonus_points: number
  net_run_rate: number
}

export const getTeamStanding = unstable_cache(
  async (seasonId: string, teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_points_table")
      .select("position, played, won, lost, tied, no_result, points, bonus_points, net_run_rate")
      .eq("season_id", seasonId)
      .eq("team_id", teamId)
      .single<TeamStandingRow>()
    return data
  },
  ["team-standing"],
  { revalidate: 21600 }
)

export interface TeamSeasonStatsRow {
  highest_total: number | null
  lowest_total: number | null
  total_sixes: number | null
  total_fours: number | null
  total_wickets_taken: number | null
  average_run_rate: number | null
  average_economy: number | null
}

export const getTeamSeasonStatistics = unstable_cache(
  async (seasonId: string, teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("team_season_statistics")
      .select("highest_total, lowest_total, total_sixes, total_fours, total_wickets_taken, average_run_rate, average_economy")
      .eq("season_id", seasonId)
      .eq("team_id", teamId)
      .single<TeamSeasonStatsRow>()
    return data
  },
  ["team-season-statistics"],
  { revalidate: 21600 }
)

export interface TeamBatterRow {
  runs: number
  matches: number
  innings: number
  fours: number
  sixes: number
  average: number | null
  strike_rate: number | null
  player: { id: string; full_name: string; slug: string }
}

export const getTeamBatters = unstable_cache(
  async (seasonId: string, teamId: string, limit = 5) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("player_season_batting_stats")
      .select(`
        runs, matches, innings, fours, sixes, average, strike_rate,
        player:players!player_id(id, full_name, slug)
      `)
      .eq("season_id", seasonId)
      .eq("team_id", teamId)
      .order("runs", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as TeamBatterRow[]
  },
  ["team-batters"],
  { revalidate: 21600 }
)

export interface TeamBowlerRow {
  wickets: number
  matches: number
  innings: number
  economy: number | null
  average: number | null
  player: { id: string; full_name: string; slug: string }
}

export const getTeamBowlers = unstable_cache(
  async (seasonId: string, teamId: string, limit = 5) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("player_season_bowling_stats")
      .select(`
        wickets, matches, innings, economy, average,
        player:players!player_id(id, full_name, slug)
      `)
      .eq("season_id", seasonId)
      .eq("team_id", teamId)
      .order("wickets", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as TeamBowlerRow[]
  },
  ["team-bowlers"],
  { revalidate: 21600 }
)

export interface TeamMatchRow {
  id: string
  slug: string | null
  match_number: string | null
  stage: string | null
  match_date: string
  match_time: string | null
  format: string
  status: string
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  venue: { name: string; city: string | null } | null
  team_a: { id: string; name: string; short_name: string; logo_url: string | null }
  team_b: { id: string; name: string; short_name: string; logo_url: string | null }
  winner: { id: string; name: string; short_name: string } | null
  innings: InningsRow[]
}

export const getTeamMatches = unstable_cache(
  async (seasonId: string, teamId: string, limit = 5) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        id, slug, match_number, stage, match_date, match_time, format, status,
        win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        innings(match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over)
      `)
      .eq("season_id", seasonId)
      .eq("status", "completed")
      .or(`team_a_id.eq.${teamId},team_b_id.eq.${teamId}`)
      .order("match_date", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as TeamMatchRow[]
  },
  ["team-matches"],
  { revalidate: 21600 }
)

// ─── Venue Detail queries ───────────────────────────────────────────

export interface VenueDetailRow {
  id: string
  name: string
  city: string | null
  country: string | null
  capacity: string | null
  image_url: string | null
  slug: string
}

export interface VenueStatRow {
  venue_id: string
  matches_played: number | null
  avg_first_innings_score: number | null
  avg_second_innings_score: number | null
  highest_total: number | null
  highest_total_match_id: string | null
  lowest_total: number | null
  lowest_total_match_id: string | null
  toss_win_pct: number | null
  bat_first_win_pct: number | null
  chase_win_pct: number | null
}

export interface VenueRecordRow {
  id: string
  record_type: string
  value_numeric: number | null
  value_display: string | null
  achieved_on: string | null
  player: { id: string; full_name: string; slug: string } | null
  team: { id: string; name: string; short_name: string; logo_url: string | null } | null
}

export interface VenueMatchRow {
  id: string
  slug: string | null
  match_number: string | null
  stage: string | null
  match_date: string
  match_time: string | null
  format: string
  status: string
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  team_a: { id: string; name: string; short_name: string; logo_url: string | null }
  team_b: { id: string; name: string; short_name: string; logo_url: string | null }
  winner: { id: string; name: string; short_name: string } | null
  player_of_match: { full_name: string } | null
  innings: InningsRow[]
}

export const getVenueBySlug = unstable_cache(
  async (venueSlug: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("venues")
      .select("id, name, city, country, capacity, image_url, slug")
      .eq("slug", venueSlug)
      .single<VenueDetailRow>()
    return data
  },
  ["venue-by-slug"],
  { revalidate: 86400 }
)

export const getVenueStats = unstable_cache(
  async (venueId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("venue_statistics")
      .select("venue_id, matches_played, avg_first_innings_score, avg_second_innings_score, highest_total, highest_total_match_id, lowest_total, lowest_total_match_id, toss_win_pct, bat_first_win_pct, chase_win_pct")
      .eq("venue_id", venueId)
      .single<VenueStatRow>()
    return data
  },
  ["venue-stats"],
  { revalidate: 86400 }
)

export const getVenueRecords = unstable_cache(
  async (venueId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("venue_records")
      .select(`
        id, record_type, value_numeric, value_display, achieved_on,
        player:players!player_id(id, full_name, slug),
        team:teams!team_id(id, name, short_name, logo_url)
      `)
      .eq("venue_id", venueId)
      .order("record_type")
    return (data ?? []) as unknown as VenueRecordRow[]
  },
  ["venue-records"],
  { revalidate: 86400 }
)

export const getVenueMatches = unstable_cache(
  async (seasonId: string, venueId: string, limit = 10) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        id, slug, match_number, stage, match_date, match_time, format, status,
        win_by_runs, win_by_wickets, result_type,
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        player_of_match:players!player_of_match_id(full_name),
        innings(match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over)
      `)
      .eq("season_id", seasonId)
      .eq("venue_id", venueId)
      .order("match_date", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as VenueMatchRow[]
  },
  ["venue-matches"],
  { revalidate: 21600 }
)
