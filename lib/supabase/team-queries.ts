import { cache } from "react"
import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface TeamProfile {
  id: string
  slug: string
  name: string
  short_name: string
  logo_url: string | null
  country: string | null
  city: string | null
  founded_year: number | null
  description: string | null
  official_website: string | null
  owner: string | null
  head_coach: string | null
  primary_color: string | null
  secondary_color: string | null
  social_instagram: string | null
  social_x: string | null
  social_facebook: string | null
  social_youtube: string | null
  home_venue: { id: string; name: string; city: string | null; region: string | null; country: string | null; slug: string; image_url: string | null; capacity: string | null } | null
}

export interface TeamSquadPlayer {
  id: string
  slug: string
  full_name: string
  image_url: string | null
  role: string | null
  nationality: string | null
  jersey_number: number | null
  batting_style: string | null
  bowling_style: string | null
  is_captain: boolean
  is_wicketkeeper: boolean
}

export interface TeamMatchRow {
  id: string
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
  league: { name: string; short_name: string | null; slug: string } | null
  season: { label: string } | null
}

export interface TeamSeasonHistory {
  season_id: string
  season_label: string
  league_name: string
  league_slug: string
  played: number
  won: number
  lost: number
  tied: number
  no_result: number
  points: number
  net_run_rate: number
  position: number | null
  is_champion: boolean
}

export interface TeamSeasonStats {
  highest_total: number | null
  lowest_total: number | null
  total_sixes: number
  total_fours: number
  total_wickets_taken: number
  average_run_rate: number | null
}

export interface TeamListItem {
  id: string
  slug: string
  name: string
  short_name: string
  logo_url: string | null
  city: string | null
  country: string | null
  home_venue_name: string | null
  leagues: string[]
  primary_color: string | null
  secondary_color: string | null
}

export const getAllTeams = unstable_cache(
  async (): Promise<TeamListItem[]> => {
    const supabase = createServerClient()

    const [teamsResult, seasonTeamsResult] = await Promise.all([
      supabase.from("teams").select("id, slug, name, short_name, logo_url, home_venue_id, country, city, primary_color, secondary_color").order("name"),
      supabase.from("season_teams").select("team_id, season:seasons!season_id(league:leagues!league_id(name, country))"),
    ])

    const teams = teamsResult.data
    const seasonTeams = seasonTeamsResult.data

    const venueIds = new Set<string>()
    for (const t of (teams ?? []) as { home_venue_id: string | null }[]) {
      if (t.home_venue_id) venueIds.add(t.home_venue_id)
    }

    const venueMap = new Map<string, { name: string; city: string | null; country: string | null }>()
    if (venueIds.size > 0) {
      const { data: venues } = await supabase
        .from("venues")
        .select("id, name, city, country")
        .in("id", Array.from(venueIds))
      for (const v of (venues ?? []) as { id: string; name: string; city: string | null; country: string | null }[]) {
        venueMap.set(v.id, { name: v.name, city: v.city, country: v.country })
      }
    }

    type STRow = { team_id: string; season: { league: { name: string; country: string | null } } }
    const leagueMap = new Map<string, Set<string>>()
    const leagueCountryMap = new Map<string, string>()
    for (const r of (seasonTeams ?? []) as unknown as STRow[]) {
      if (!r.season?.league?.name) continue
      if (!leagueMap.has(r.team_id)) leagueMap.set(r.team_id, new Set())
      leagueMap.get(r.team_id)!.add(r.season.league.name)
      if (r.season.league.country && !leagueCountryMap.has(r.team_id)) {
        leagueCountryMap.set(r.team_id, r.season.league.country)
      }
    }

    const unresolvedTeamIds = ((teams ?? []) as Record<string, unknown>[])
      .filter((row) => {
        const teamId = row.id as string
        const homeVenue = row.home_venue_id ? venueMap.get(row.home_venue_id as string) : undefined
        return !row.country && !homeVenue?.country && !leagueCountryMap.has(teamId)
      })
      .map((row) => row.id as string)

    type MVRow = { team_a_id: string; team_b_id: string; venue: { country: string | null }[] | { country: string | null } | null }
    const matchCountryMap = new Map<string, Map<string, number>>()
    if (unresolvedTeamIds.length > 0) {
      const idList = unresolvedTeamIds.join(",")
      const { data: matchVenueData } = await supabase
        .from("matches")
        .select("team_a_id, team_b_id, venue:venues!venue_id(country)")
        .or(`team_a_id.in.(${idList}),team_b_id.in.(${idList})`)
      for (const m of (matchVenueData ?? []) as unknown as MVRow[]) {
        const venueData = Array.isArray(m.venue) ? m.venue[0] : m.venue
        const c = venueData?.country
        if (!c) continue
        for (const tid of [m.team_a_id, m.team_b_id]) {
          if (!matchCountryMap.has(tid)) matchCountryMap.set(tid, new Map())
          const counts = matchCountryMap.get(tid)!
          counts.set(c, (counts.get(c) ?? 0) + 1)
        }
      }
    }

    function deriveCountry(teamId: string, row: Record<string, unknown>): string | null {
      if (row.country) return row.country as string
      const homeVenue = row.home_venue_id ? venueMap.get(row.home_venue_id as string) : undefined
      if (homeVenue?.country) return homeVenue.country
      if (leagueCountryMap.has(teamId)) return leagueCountryMap.get(teamId)!
      const counts = matchCountryMap.get(teamId)
      if (counts && counts.size > 0) {
        let best = ""
        let bestCount = 0
        for (const [c, n] of counts) {
          if (n > bestCount) { best = c; bestCount = n }
        }
        return best || null
      }
      return null
    }

    return ((teams ?? []) as Record<string, unknown>[]).map((row) => {
      const venue = row.home_venue_id ? venueMap.get(row.home_venue_id as string) : undefined
      const teamId = row.id as string
      return {
        id: teamId,
        slug: row.slug as string,
        name: row.name as string,
        short_name: row.short_name as string,
        logo_url: (row.logo_url as string) ?? null,
        city: (row.city as string) ?? venue?.city ?? null,
        country: deriveCountry(teamId, row),
        home_venue_name: venue?.name ?? null,
        leagues: Array.from(leagueMap.get(teamId) ?? []),
        primary_color: (row.primary_color as string) ?? null,
        secondary_color: (row.secondary_color as string) ?? null,
      }
    })
  },
  ["all-teams"],
  { revalidate: 86400 }
)

const getTeamBySlugCached = unstable_cache(
  async (slug: string): Promise<TeamProfile | null> => {
    const supabase = createServerClient()

    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .eq("slug", slug)
      .single()

    if (error || !data) return null

    const row = data as Record<string, unknown>

    let homeVenue: TeamProfile["home_venue"] = null
    if (row.home_venue_id) {
      const { data: venue } = await supabase
        .from("venues")
        .select("id, name, city, region, country, slug, image_url, capacity")
        .eq("id", row.home_venue_id as string)
        .single()
      homeVenue = venue as TeamProfile["home_venue"]
    }

    return {
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      short_name: row.short_name as string,
      logo_url: (row.logo_url as string) ?? null,
      country: (row.country as string) ?? null,
      city: (row.city as string) ?? null,
      founded_year: (row.founded_year as number) ?? null,
      description: (row.description as string) ?? null,
      official_website: (row.official_website as string) ?? null,
      owner: (row.owner as string) ?? null,
      head_coach: (row.head_coach as string) ?? null,
      primary_color: (row.primary_color as string) ?? null,
      secondary_color: (row.secondary_color as string) ?? null,
      social_instagram: (row.social_instagram as string) ?? null,
      social_x: (row.social_x as string) ?? null,
      social_facebook: (row.social_facebook as string) ?? null,
      social_youtube: (row.social_youtube as string) ?? null,
      home_venue: homeVenue,
    }
  },
  ["team-detail-by-slug"],
  { revalidate: 86400 }
)

export const getTeamBySlug = cache((slug: string) => getTeamBySlugCached(slug))

export const getTeamCurrentSquad = unstable_cache(
  async (teamId: string): Promise<TeamSquadPlayer[]> => {
    const supabase = createServerClient()

    const { data: currentSeasons } = await supabase
      .from("season_teams")
      .select("season_id, season:seasons!season_id(is_current, start_date)")
      .eq("team_id", teamId)

    type SeasonTeamRow = { season_id: string; season: { is_current: boolean; start_date: string | null } }
    const rows = (currentSeasons ?? []) as unknown as SeasonTeamRow[]

    const currentSeason = rows.find((r) => r.season?.is_current)
    const latestSeason = rows.sort((a, b) => {
      const da = a.season?.start_date ?? ""
      const db = b.season?.start_date ?? ""
      return db.localeCompare(da)
    })[0]

    const seasonId = currentSeason?.season_id ?? latestSeason?.season_id
    if (!seasonId) return []

    const { data } = await supabase
      .from("season_squads")
      .select(`
        is_captain, is_wicketkeeper,
        player:players!player_id(*)
      `)
      .eq("season_id", seasonId)
      .eq("team_id", teamId)

    type PlayerRow = Record<string, unknown>
    type SquadRow = { is_captain: boolean; is_wicketkeeper: boolean; player: PlayerRow }

    return ((data ?? []) as unknown as SquadRow[]).map((row) => ({
      id: row.player.id as string,
      slug: row.player.slug as string,
      full_name: row.player.full_name as string,
      image_url: (row.player.image_url as string) ?? null,
      role: (row.player.role as string) ?? null,
      nationality: (row.player.nationality as string) ?? null,
      jersey_number: (row.player.jersey_number as number) ?? null,
      batting_style: (row.player.batting_style as string) ?? null,
      bowling_style: (row.player.bowling_style as string) ?? null,
      is_captain: row.is_captain,
      is_wicketkeeper: row.is_wicketkeeper,
    }))
  },
  ["team-current-squad"],
  { revalidate: 43200 }
)

export interface TeamSquadSeason {
  season_id: string
  label: string
  is_current: boolean
}

export const getTeamSquadSeasons = unstable_cache(
  async (teamId: string): Promise<TeamSquadSeason[]> => {
    const supabase = createServerClient()

    const { data } = await supabase
      .from("season_squads")
      .select("season_id, season:seasons!season_id(label, is_current)")
      .eq("team_id", teamId)

    type Row = { season_id: string; season: { label: string; is_current: boolean } }
    const rows = (data ?? []) as unknown as Row[]

    const seen = new Map<string, TeamSquadSeason>()
    for (const r of rows) {
      if (!seen.has(r.season_id)) {
        seen.set(r.season_id, {
          season_id: r.season_id,
          label: r.season.label,
          is_current: r.season.is_current,
        })
      }
    }

    return Array.from(seen.values()).sort((a, b) => b.label.localeCompare(a.label))
  },
  ["team-squad-seasons"],
  { revalidate: 43200 }
)

export const getTeamSeasonSquad = unstable_cache(
  async (teamId: string, seasonId: string): Promise<TeamSquadPlayer[]> => {
    const supabase = createServerClient()

    const { data } = await supabase
      .from("season_squads")
      .select(`
        is_captain, is_wicketkeeper,
        player:players!player_id(*)
      `)
      .eq("season_id", seasonId)
      .eq("team_id", teamId)

    type PlayerRow = Record<string, unknown>
    type SquadRow = { is_captain: boolean; is_wicketkeeper: boolean; player: PlayerRow }

    return ((data ?? []) as unknown as SquadRow[]).map((row) => ({
      id: row.player.id as string,
      slug: row.player.slug as string,
      full_name: row.player.full_name as string,
      image_url: (row.player.image_url as string) ?? null,
      role: (row.player.role as string) ?? null,
      nationality: (row.player.nationality as string) ?? null,
      jersey_number: (row.player.jersey_number as number) ?? null,
      batting_style: (row.player.batting_style as string) ?? null,
      bowling_style: (row.player.bowling_style as string) ?? null,
      is_captain: row.is_captain,
      is_wicketkeeper: row.is_wicketkeeper,
    }))
  },
  ["team-season-squad"],
  { revalidate: 43200 }
)

export const getTeamUpcomingMatches = unstable_cache(
  async (teamId: string, limit = 5): Promise<TeamMatchRow[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        id, match_number, stage, match_date, match_time, format, status,
        win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        league:leagues!league_id(name, short_name, slug),
        season:seasons!season_id(label)
      `)
      .or(`team_a_id.eq.${teamId},team_b_id.eq.${teamId}`)
      .eq("status", "upcoming")
      .order("match_date", { ascending: true })
      .limit(limit)
    return (data ?? []) as unknown as TeamMatchRow[]
  },
  ["team-upcoming-matches"],
  { revalidate: 21600 }
)

export const getTeamRecentMatches = unstable_cache(
  async (teamId: string, limit = 5): Promise<TeamMatchRow[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(`
        id, match_number, stage, match_date, match_time, format, status,
        win_by_runs, win_by_wickets, result_type,
        venue:venues!venue_id(name, city),
        team_a:teams!team_a_id(id, name, short_name, logo_url),
        team_b:teams!team_b_id(id, name, short_name, logo_url),
        winner:teams!winner_id(id, name, short_name),
        league:leagues!league_id(name, short_name, slug),
        season:seasons!season_id(label)
      `)
      .or(`team_a_id.eq.${teamId},team_b_id.eq.${teamId}`)
      .eq("status", "completed")
      .order("match_date", { ascending: false })
      .limit(limit)
    return (data ?? []) as unknown as TeamMatchRow[]
  },
  ["team-recent-matches"],
  { revalidate: 21600 }
)

export const getTeamRecentMatchInnings = unstable_cache(
  async (matchIds: string[]) => {
    if (matchIds.length === 0) return []
    const supabase = createServerClient()
    const { data } = await supabase
      .from("innings")
      .select("match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over")
      .in("match_id", matchIds)
    return (data ?? []) as { match_id: string; innings_number: number; batting_team_id: string; total_runs: number; total_wickets: number; total_overs_display: string | null; is_super_over?: boolean }[]
  },
  ["team-recent-match-innings"],
  { revalidate: 21600 }
)

export const getTeamSeasonHistory = unstable_cache(
  async (teamId: string): Promise<TeamSeasonHistory[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_points_table")
      .select(`
        played, won, lost, tied, no_result, points, net_run_rate, position,
        season:seasons!season_id(id, label, league_id, current_champion_id,
          league:leagues!league_id(name, slug)
        )
      `)
      .eq("team_id", teamId)

    type HistoryRow = {
      played: number; won: number; lost: number; tied: number; no_result: number
      points: number; net_run_rate: number; position: number | null
      season: {
        id: string; label: string; league_id: string; current_champion_id: string | null
        league: { name: string; slug: string }
      }
    }

    return ((data ?? []) as unknown as HistoryRow[])
      .map((row) => ({
        season_id: row.season.id,
        season_label: row.season.label,
        league_name: row.season.league.name,
        league_slug: row.season.league.slug,
        played: row.played,
        won: row.won,
        lost: row.lost,
        tied: row.tied,
        no_result: row.no_result,
        points: row.points,
        net_run_rate: row.net_run_rate,
        position: row.position,
        is_champion: row.season.current_champion_id === teamId,
      }))
      .sort((a, b) => b.season_label.localeCompare(a.season_label))
  },
  ["team-season-history"],
  { revalidate: 43200 }
)

export const getTeamOverallStats = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_points_table")
      .select("played, won, lost, tied, no_result")
      .eq("team_id", teamId)

    type PtsRow = { played: number; won: number; lost: number; tied: number; no_result: number }
    const rows = (data ?? []) as PtsRow[]

    const totals = rows.reduce(
      (acc, r) => ({
        matches: acc.matches + r.played,
        wins: acc.wins + r.won,
        losses: acc.losses + r.lost,
        ties: acc.ties + r.tied,
        no_results: acc.no_results + r.no_result,
      }),
      { matches: 0, wins: 0, losses: 0, ties: 0, no_results: 0 }
    )

    const winPct = totals.matches > 0 ? ((totals.wins / totals.matches) * 100).toFixed(1) : null

    const [{ data: highRow }, { data: lowRow }] = await Promise.all([
      supabase
        .from("innings")
        .select("total_runs, total_wickets")
        .eq("batting_team_id", teamId)
        .eq("is_super_over", false)
        .order("total_runs", { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from("innings")
        .select("total_runs, total_wickets")
        .eq("batting_team_id", teamId)
        .eq("is_super_over", false)
        .order("total_runs", { ascending: true })
        .limit(1)
        .single(),
    ])

    const highestScore = highRow ? `${highRow.total_runs}/${highRow.total_wickets}` : null
    const lowestScore = lowRow ? `${lowRow.total_runs}/${lowRow.total_wickets}` : null

    return { ...totals, winPercentage: winPct, highestScore, lowestScore }
  },
  ["team-overall-stats"],
  { revalidate: 43200 }
)

export const getTeamSeasonStats = unstable_cache(
  async (teamId: string): Promise<TeamSeasonStats | null> => {
    const supabase = createServerClient()

    const { data: currentSeasons } = await supabase
      .from("season_teams")
      .select("season_id, season:seasons!season_id(is_current)")
      .eq("team_id", teamId)

    type Row = { season_id: string; season: { is_current: boolean } }
    const current = ((currentSeasons ?? []) as unknown as Row[]).find((r) => r.season?.is_current)
    if (!current) return null

    const { data } = await supabase
      .from("team_season_statistics")
      .select("highest_total, lowest_total, total_sixes, total_fours, total_wickets_taken, average_run_rate")
      .eq("season_id", current.season_id)
      .eq("team_id", teamId)
      .single()

    return (data as TeamSeasonStats) ?? null
  },
  ["team-season-stats"],
  { revalidate: 21600 }
)

export const getTeamAchievements = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("seasons")
      .select("label, league:leagues!league_id(name, slug)")
      .eq("current_champion_id", teamId)
      .order("label", { ascending: false })

    type ChampRow = { label: string; league: { name: string; slug: string } }
    return (data ?? []) as unknown as ChampRow[]
  },
  ["team-achievements"],
  { revalidate: 86400 }
)

export const getTeamRunnersUp = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_points_table")
      .select("season:seasons!season_id(label, league:leagues!league_id(name, slug))")
      .eq("team_id", teamId)
      .eq("position", 2)

    type Row = { season: { label: string; league: { name: string; slug: string } } }
    return (data ?? []) as unknown as Row[]
  },
  ["team-runners-up"],
  { revalidate: 86400 }
)

export const getOtherTeamsInLeagues = unstable_cache(
  async (teamId: string, leagueIds: string[]): Promise<{ id: string; slug: string; name: string; short_name: string; logo_url: string | null }[]> => {
    if (leagueIds.length === 0) return []
    const supabase = createServerClient()

    const { data: seasons } = await supabase
      .from("seasons")
      .select("id")
      .in("league_id", leagueIds)

    const seasonIds = (seasons ?? []).map((s) => (s as { id: string }).id)
    if (seasonIds.length === 0) return []

    const { data } = await supabase
      .from("season_teams")
      .select("team:teams!team_id(id, slug, name, short_name, logo_url)")
      .in("season_id", seasonIds)
      .neq("team_id", teamId)

    type Row = { team: { id: string; slug: string; name: string; short_name: string; logo_url: string | null } | null }
    const rows = (data ?? []) as unknown as Row[]
    const teamMap = new Map<string, { id: string; slug: string; name: string; short_name: string; logo_url: string | null }>()
    for (const r of rows) {
      if (r.team && !teamMap.has(r.team.id)) {
        teamMap.set(r.team.id, r.team)
      }
    }
    return Array.from(teamMap.values()).sort((a, b) => a.name.localeCompare(b.name))
  },
  ["other-teams-in-leagues"],
  { revalidate: 86400 }
)

export const getTeamLeagues = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("season_teams")
      .select("season:seasons!season_id(league:leagues!league_id(id, name, slug, logo_url))")
      .eq("team_id", teamId)

    type Row = { season: { league: { id: string; name: string; slug: string; logo_url: string | null } } }
    const rows = (data ?? []) as unknown as Row[]
    const leagueMap = new Map<string, { id: string; name: string; slug: string; logo_url: string | null }>()
    for (const r of rows) {
      if (r.season?.league && !leagueMap.has(r.season.league.id)) {
        leagueMap.set(r.season.league.id, r.season.league)
      }
    }
    return Array.from(leagueMap.values())
  },
  ["team-leagues"],
  { revalidate: 86400 }
)
