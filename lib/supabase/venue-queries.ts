import { cache } from "react"
import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface VenueProfile {
  id: string
  slug: string
  name: string
  city: string | null
  country: string | null
  region: string | null
  capacity: string | null
  image_url: string | null
  image_source: string | null
  image_source_url: string | null
  image_author: string | null
  image_license: string | null
  image_license_url: string | null
  image_attribution: string | null
  also_known_as: string[]
  former_name: string[]
  opened: string | null
  governing_body: string | null
  timezone: string | null
  ends: string[]
  floodlights: string | null
  pitch_type: string | null
  ground_size: string | null
  formats_hosted: string[]
}

export interface VenueHomeTeam {
  id: string
  slug: string
  name: string
  short_name: string
  logo_url: string | null
}

export interface VenueListItem extends VenueProfile {
  matchCount: number
}

export interface VenueMatchRow {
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
  team_a: { id: string; name: string; short_name: string; logo_url: string | null }
  team_b: { id: string; name: string; short_name: string; logo_url: string | null }
  winner: { id: string; name: string; short_name: string } | null
  league: { id: string; name: string; short_name: string | null; slug: string } | null
  season: { id: string; label: string } | null
}

function mapVenueRow(row: Record<string, unknown>): VenueProfile {
  return {
    id: row.id as string,
    slug: row.slug as string,
    name: row.name as string,
    city: (row.city as string) ?? null,
    country: (row.country as string) ?? null,
    region: (row.region as string) ?? null,
    capacity: (row.capacity as string) ?? null,
    image_url: (row.image_url as string) ?? null,
    image_source: (row.image_source as string) ?? null,
    image_source_url: (row.image_source_url as string) ?? null,
    image_author: (row.image_author as string) ?? null,
    image_license: (row.image_license as string) ?? null,
    image_license_url: (row.image_license_url as string) ?? null,
    image_attribution: (row.image_attribution as string) ?? null,
    also_known_as: (row.also_known_as as string[]) ?? [],
    former_name: (row.former_name as string[]) ?? [],
    opened: (row.opened as string) ?? null,
    governing_body: (row.governing_body as string) ?? null,
    timezone: (row.timezone as string) ?? null,
    ends: (row.ends as string[]) ?? [],
    floodlights: (row.floodlights as string) ?? null,
    pitch_type: (row.pitch_type as string) ?? null,
    ground_size: (row.ground_size as string) ?? null,
    formats_hosted: (row.formats_hosted as string[]) ?? [],
  }
}

const getVenueBySlugCached = unstable_cache(
  async (slug: string): Promise<VenueProfile | null> => {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from("venues")
      .select("*")
      .eq("slug", slug)
      .single()

    if (error || !data) return null
    return mapVenueRow(data as Record<string, unknown>)
  },
  ["venue-detail-by-slug"],
  { revalidate: 86400 }
)

export const getVenueBySlug = cache((slug: string) => getVenueBySlugCached(slug))

export const getAllVenues = unstable_cache(
  async (): Promise<VenueListItem[]> => {
    const supabase = createServerClient()

    const [{ data: venues }, { data: counts }] = await Promise.all([
      supabase.from("venues").select("*").order("name"),
      supabase.rpc("get_venue_match_counts"),
    ])

    const countMap = new Map<string, number>()
    for (const row of (counts ?? []) as { venue_id: string; match_count: number }[]) {
      countMap.set(row.venue_id, Number(row.match_count))
    }

    return ((venues ?? []) as Record<string, unknown>[]).map((row) => ({
      ...mapVenueRow(row),
      matchCount: countMap.get(row.id as string) ?? 0,
    }))
  },
  ["all-venues"],
  { revalidate: 86400 }
)

const MATCH_SELECT = `
  id, match_number, stage, match_date, match_time, format, status,
  win_by_runs, win_by_wickets, result_type,
  team_a:teams!team_a_id(id, name, short_name, logo_url),
  team_b:teams!team_b_id(id, name, short_name, logo_url),
  winner:teams!winner_id(id, name, short_name),
  league:leagues!league_id(id, name, short_name, slug),
  season:seasons!season_id(id, label)
` as const

export const getVenueMatches = unstable_cache(
  async (venueId: string, limit = 50): Promise<VenueMatchRow[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("venue_id", venueId)
      .order("match_date", { ascending: false })
      .limit(limit)

    return (data ?? []) as unknown as VenueMatchRow[]
  },
  ["venue-detail-matches"],
  { revalidate: 21600 }
)

export const getVenueUpcomingMatches = unstable_cache(
  async (venueId: string): Promise<VenueMatchRow[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("venue_id", venueId)
      .eq("status", "upcoming")
      .order("match_date", { ascending: true })

    return (data ?? []) as unknown as VenueMatchRow[]
  },
  ["venue-upcoming-matches"],
  { revalidate: 21600 }
)

export const getVenueRecentMatches = unstable_cache(
  async (venueId: string, limit = 5): Promise<VenueMatchRow[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("venue_id", venueId)
      .eq("status", "completed")
      .order("match_date", { ascending: false })
      .limit(limit)

    return (data ?? []) as unknown as VenueMatchRow[]
  },
  ["venue-recent-matches"],
  { revalidate: 21600 }
)

export interface VenueMatchFilters {
  format?: string
  leagueId?: string
  seasonId?: string
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export const getVenueAllMatches = unstable_cache(
  async (
    venueId: string,
    page = 1,
    pageSize = 10,
    filters: VenueMatchFilters = {},
  ): Promise<PaginatedResult<VenueMatchRow>> => {
    const supabase = createServerClient()
    let query = supabase
      .from("matches")
      .select(MATCH_SELECT, { count: "exact" })
      .eq("venue_id", venueId)

    if (filters.format) query = query.eq("format", filters.format)
    if (filters.leagueId) query = query.eq("league_id", filters.leagueId)
    if (filters.seasonId) query = query.eq("season_id", filters.seasonId)

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count } = await query
      .order("match_date", { ascending: false })
      .range(from, to)

    const total = count ?? 0
    return {
      data: (data ?? []) as unknown as VenueMatchRow[],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  },
  ["venue-all-matches"],
  { revalidate: 21600 }
)

export const getVenueMatchFormats = unstable_cache(
  async (venueId: string): Promise<string[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select("format")
      .eq("venue_id", venueId)

    const formats = new Set<string>()
    for (const row of (data ?? []) as { format: string }[]) {
      if (row.format) formats.add(row.format)
    }
    return Array.from(formats).sort()
  },
  ["venue-match-formats"],
  { revalidate: 43200 }
)

export interface VenueSeasonOption {
  id: string
  label: string
}

export const getVenueSeasons = unstable_cache(
  async (venueId: string): Promise<VenueSeasonOption[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select("season:seasons!season_id(id, label)")
      .eq("venue_id", venueId)

    type Row = { season: { id: string; label: string } | null }
    const rows = (data ?? []) as unknown as Row[]
    const map = new Map<string, string>()
    for (const r of rows) {
      if (r.season && !map.has(r.season.id)) map.set(r.season.id, r.season.label)
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }))
  },
  ["venue-detail-seasons"],
  { revalidate: 43200 }
)

export const getVenueMatchInnings = unstable_cache(
  async (matchIds: string[]) => {
    if (matchIds.length === 0) return []
    const supabase = createServerClient()
    const { data } = await supabase
      .from("innings")
      .select("match_id, innings_number, batting_team_id, total_runs, total_wickets, total_overs_display, is_super_over")
      .in("match_id", matchIds)

    return (data ?? []) as {
      match_id: string
      innings_number: number
      batting_team_id: string
      total_runs: number
      total_wickets: number
      total_overs_display: string | null
      is_super_over?: boolean
    }[]
  },
  ["venue-match-innings"],
  { revalidate: 21600 }
)

export const getVenueLeagues = unstable_cache(
  async (venueId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("matches")
      .select("league:leagues!league_id(id, name, slug, logo_url)")
      .eq("venue_id", venueId)

    type Row = { league: { id: string; name: string; slug: string; logo_url: string | null } }
    const rows = (data ?? []) as unknown as Row[]

    const leagueMap = new Map<string, { id: string; name: string; slug: string; logo_url: string | null }>()
    for (const r of rows) {
      if (r.league && !leagueMap.has(r.league.id)) {
        leagueMap.set(r.league.id, r.league)
      }
    }
    return Array.from(leagueMap.values())
  },
  ["venue-detail-leagues"],
  { revalidate: 43200 }
)

export const getVenueStats = unstable_cache(
  async (venueId: string) => {
    const supabase = createServerClient()

    const { data: matches } = await supabase
      .from("matches")
      .select("id, status, winner_id, team_a_id, team_b_id")
      .eq("venue_id", venueId)

    const matchRows = (matches ?? []) as {
      id: string
      status: string
      winner_id: string | null
      team_a_id: string
      team_b_id: string
    }[]

    const completedMatches = matchRows.filter((m) => m.status === "completed")
    const completedIds = completedMatches.map((m) => m.id)

    if (completedIds.length === 0) {
      return {
        totalMatches: matchRows.length,
        completedMatches: 0,
        highestTotal: null,
        lowestTotal: null,
        avgFirstInningsScore: null,
        avgSecondInningsScore: null,
        battingFirstWins: 0,
        battingSecondWins: 0,
      }
    }

    const { data: innings } = await supabase
      .from("innings")
      .select("match_id, innings_number, batting_team_id, total_runs, total_wickets, is_super_over")
      .in("match_id", completedIds)

    const inningsRows = (innings ?? []) as {
      match_id: string
      innings_number: number
      batting_team_id: string
      total_runs: number
      total_wickets: number
      is_super_over?: boolean
    }[]

    let highestTotal: { runs: number; wickets: number } | null = null
    let lowestTotal: { runs: number; wickets: number } | null = null
    let firstInningsTotal = 0
    let firstInningsCount = 0
    let secondInningsTotal = 0
    let secondInningsCount = 0

    for (const inn of inningsRows) {
      if (inn.is_super_over) continue
      if (!highestTotal || inn.total_runs > highestTotal.runs) {
        highestTotal = { runs: inn.total_runs, wickets: inn.total_wickets }
      }
      if (!lowestTotal || inn.total_runs < lowestTotal.runs) {
        lowestTotal = { runs: inn.total_runs, wickets: inn.total_wickets }
      }
      if (inn.innings_number === 1) {
        firstInningsTotal += inn.total_runs
        firstInningsCount++
      } else if (inn.innings_number === 2) {
        secondInningsTotal += inn.total_runs
        secondInningsCount++
      }
    }

    const inningsByMatch = new Map<string, typeof inningsRows>()
    for (const inn of inningsRows) {
      const list = inningsByMatch.get(inn.match_id) ?? []
      list.push(inn)
      inningsByMatch.set(inn.match_id, list)
    }

    let battingFirstWins = 0
    let battingSecondWins = 0
    for (const m of completedMatches) {
      if (!m.winner_id) continue
      const matchInnings = inningsByMatch.get(m.id)
      if (!matchInnings) continue
      const firstInnings = matchInnings.find((i) => i.innings_number === 1)
      if (!firstInnings) continue
      if (firstInnings.batting_team_id === m.winner_id) {
        battingFirstWins++
      } else {
        battingSecondWins++
      }
    }

    return {
      totalMatches: matchRows.length,
      completedMatches: completedMatches.length,
      highestTotal,
      lowestTotal,
      avgFirstInningsScore: firstInningsCount > 0 ? Math.round(firstInningsTotal / firstInningsCount) : null,
      avgSecondInningsScore: secondInningsCount > 0 ? Math.round(secondInningsTotal / secondInningsCount) : null,
      battingFirstWins,
      battingSecondWins,
    }
  },
  ["venue-detail-stats"],
  { revalidate: 43200 }
)

export const getVenuesByCountry = unstable_cache(
  async (country: string, excludeVenueId: string): Promise<Pick<VenueProfile, "id" | "slug" | "name" | "city">[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("venues")
      .select("id, slug, name, city")
      .eq("country", country)
      .neq("id", excludeVenueId)
      .order("name")

    return (data ?? []) as { id: string; slug: string; name: string; city: string | null }[]
  },
  ["venues-by-country"],
  { revalidate: 86400 }
)

export const getVenueHomeTeams = unstable_cache(
  async (venueId: string): Promise<VenueHomeTeam[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("teams")
      .select("id, slug, name, short_name, logo_url")
      .eq("home_venue_id", venueId)
      .order("name")

    return (data ?? []) as unknown as VenueHomeTeam[]
  },
  ["venue-home-teams"],
  { revalidate: 86400 }
)
