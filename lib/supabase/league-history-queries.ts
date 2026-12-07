import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface SeasonChampion {
  seasonId: string
  seasonLabel: string
  seasonStatus: string
  championId: string | null
  championName: string | null
  championShortName: string | null
  championLogoUrl: string | null
}

export interface TrophyCabinetEntry {
  seasonLabel: string
  champion: { name: string; short_name: string; logo_url: string | null; slug: string } | null
  runnerUp: { name: string; short_name: string; logo_url: string | null; slug: string } | null
}

export interface ChampionshipCount {
  teamId: string
  teamName: string
  teamShortName: string
  teamLogoUrl: string | null
  teamSlug: string
  titles: number
  runnerUpFinishes: number
  finalsAppearances: number
}

export interface LeagueRecordEntry {
  recordType: string
  label: string
  valueDisplay: string | null
  valueNumeric: number
  playerName: string | null
  teamName: string | null
  teamShortName: string | null
  achievedOn: string | null
}

export interface SeasonHistoryEntry {
  seasonLabel: string
  seasonStatus: string
  champion: { name: string; short_name: string; logo_url: string | null; slug: string } | null
  runnerUp: { name: string; short_name: string; logo_url: string | null; slug: string } | null
  teamsCount: number | null
  matchesPlayed: number
  topRunScorer: { name: string; runs: number } | null
  topWicketTaker: { name: string; wickets: number } | null
}

export const getLeagueChampions = unstable_cache(
  async (leagueId: string): Promise<SeasonChampion[]> => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("seasons")
      .select(`
        id, label, status, current_champion_id,
        champion:teams!current_champion_id(name, short_name, logo_url)
      `)
      .eq("league_id", leagueId)
      .order("label", { ascending: false })

    type Row = {
      id: string
      label: string
      status: string
      current_champion_id: string | null
      champion: { name: string; short_name: string; logo_url: string | null } | null
    }

    return ((data ?? []) as unknown as Row[]).map((r) => ({
      seasonId: r.id,
      seasonLabel: r.label,
      seasonStatus: r.status,
      championId: r.current_champion_id,
      championName: r.champion?.name ?? null,
      championShortName: r.champion?.short_name ?? null,
      championLogoUrl: r.champion?.logo_url ?? null,
    }))
  },
  ["league-champions"],
  { revalidate: 86400 }
)

export const getTrophyCabinet = unstable_cache(
  async (leagueId: string): Promise<TrophyCabinetEntry[]> => {
    const supabase = createServerClient()

    const { data: seasons } = await supabase
      .from("seasons")
      .select(`
        id, label, status, current_champion_id,
        champion:teams!current_champion_id(name, short_name, logo_url, slug)
      `)
      .eq("league_id", leagueId)
      .eq("status", "completed")
      .order("label", { ascending: false })

    type SeasonRow = {
      id: string
      label: string
      status: string
      current_champion_id: string | null
      champion: { name: string; short_name: string; logo_url: string | null; slug: string } | null
    }
    const seasonRows = (seasons ?? []) as unknown as SeasonRow[]

    const seasonIds = seasonRows.map((s) => s.id)
    const runnerUpMap = new Map<string, { name: string; short_name: string; logo_url: string | null; slug: string }>()

    if (seasonIds.length > 0) {
      const { data: runnersUp } = await supabase
        .from("season_points_table")
        .select("season_id, team:teams!team_id(name, short_name, logo_url, slug)")
        .in("season_id", seasonIds)
        .eq("position", 2)

      type RURow = { season_id: string; team: { name: string; short_name: string; logo_url: string | null; slug: string } }
      for (const r of (runnersUp ?? []) as unknown as RURow[]) {
        runnerUpMap.set(r.season_id, r.team)
      }
    }

    return seasonRows.map((s) => ({
      seasonLabel: s.label,
      champion: s.champion,
      runnerUp: runnerUpMap.get(s.id) ?? null,
    }))
  },
  ["trophy-cabinet"],
  { revalidate: 86400 }
)

export const getChampionshipLeaderboard = unstable_cache(
  async (leagueId: string): Promise<ChampionshipCount[]> => {
    const supabase = createServerClient()

    const { data: seasons } = await supabase
      .from("seasons")
      .select("id, current_champion_id")
      .eq("league_id", leagueId)
      .eq("status", "completed")

    type SeasonRow = { id: string; current_champion_id: string | null }
    const seasonRows = (seasons ?? []) as SeasonRow[]

    const titleCount = new Map<string, number>()
    for (const s of seasonRows) {
      if (s.current_champion_id) {
        titleCount.set(s.current_champion_id, (titleCount.get(s.current_champion_id) ?? 0) + 1)
      }
    }

    const seasonIds = seasonRows.map((s) => s.id)
    const ruCount = new Map<string, number>()
    if (seasonIds.length > 0) {
      const { data: runnersUp } = await supabase
        .from("season_points_table")
        .select("team_id")
        .in("season_id", seasonIds)
        .eq("position", 2)
      for (const r of (runnersUp ?? []) as { team_id: string }[]) {
        ruCount.set(r.team_id, (ruCount.get(r.team_id) ?? 0) + 1)
      }
    }

    const allTeamIds = new Set([...titleCount.keys(), ...ruCount.keys()])
    if (allTeamIds.size === 0) return []

    const { data: teams } = await supabase
      .from("teams")
      .select("id, name, short_name, logo_url, slug")
      .in("id", Array.from(allTeamIds))

    type TeamRow = { id: string; name: string; short_name: string; logo_url: string | null; slug: string }

    return ((teams ?? []) as TeamRow[])
      .map((t) => ({
        teamId: t.id,
        teamName: t.name,
        teamShortName: t.short_name,
        teamLogoUrl: t.logo_url,
        teamSlug: t.slug,
        titles: titleCount.get(t.id) ?? 0,
        runnerUpFinishes: ruCount.get(t.id) ?? 0,
        finalsAppearances: (titleCount.get(t.id) ?? 0) + (ruCount.get(t.id) ?? 0),
      }))
      .sort((a, b) => b.titles - a.titles || b.finalsAppearances - a.finalsAppearances)
  },
  ["championship-leaderboard"],
  { revalidate: 86400 }
)

export const getLeagueAllTimeRecords = unstable_cache(
  async (leagueId: string): Promise<LeagueRecordEntry[]> => {
    const supabase = createServerClient()

    const { data: seasons } = await supabase
      .from("seasons")
      .select("id")
      .eq("league_id", leagueId)
      .eq("status", "completed")

    const seasonIds = ((seasons ?? []) as { id: string }[]).map((s) => s.id)
    if (seasonIds.length === 0) return []

    const records: LeagueRecordEntry[] = []

    // Batting records across all seasons
    const { data: batRecs } = await supabase
      .from("batting_records")
      .select(`
        record_type, value_numeric, value_display, achieved_on,
        player:players!player_id(full_name),
        team:teams!team_id(name, short_name)
      `)
      .in("season_id", seasonIds)
      .order("value_numeric", { ascending: false })

    type RecRow = {
      record_type: string
      value_numeric: number
      value_display: string | null
      achieved_on: string | null
      player: { full_name: string } | null
      team: { name: string; short_name: string } | null
    }

    const batMap = new Map<string, RecRow>()
    for (const r of (batRecs ?? []) as unknown as RecRow[]) {
      const existing = batMap.get(r.record_type)
      if (!existing || r.value_numeric > existing.value_numeric) {
        batMap.set(r.record_type, r)
      }
    }

    const recordLabels: Record<string, string> = {
      highest_individual_score: "Highest Individual Score",
      most_sixes_innings: "Most Sixes in an Innings",
    }

    for (const [type, rec] of batMap) {
      records.push({
        recordType: type,
        label: recordLabels[type] ?? type.replace(/_/g, " "),
        valueDisplay: rec.value_display,
        valueNumeric: rec.value_numeric,
        playerName: rec.player?.full_name ?? null,
        teamName: rec.team?.name ?? null,
        teamShortName: rec.team?.short_name ?? null,
        achievedOn: rec.achieved_on,
      })
    }

    // Bowling records
    const { data: bowlRecs } = await supabase
      .from("bowling_records")
      .select(`
        record_type, value_numeric, value_display, achieved_on,
        player:players!player_id(full_name),
        team:teams!team_id(name, short_name)
      `)
      .in("season_id", seasonIds)

    const bowlLabels: Record<string, string> = {
      best_bowling_figures: "Best Bowling Figures",
      best_economy_innings: "Best Economy (min 2 overs)",
    }

    const bowlMap = new Map<string, RecRow>()
    for (const r of (bowlRecs ?? []) as unknown as RecRow[]) {
      const existing = bowlMap.get(r.record_type)
      if (r.record_type.includes("economy")) {
        if (!existing || r.value_numeric < existing.value_numeric) {
          bowlMap.set(r.record_type, r)
        }
      } else {
        if (!existing || r.value_numeric > existing.value_numeric) {
          bowlMap.set(r.record_type, r)
        }
      }
    }

    for (const [type, rec] of bowlMap) {
      records.push({
        recordType: type,
        label: bowlLabels[type] ?? type.replace(/_/g, " "),
        valueDisplay: rec.value_display,
        valueNumeric: rec.value_numeric,
        playerName: rec.player?.full_name ?? null,
        teamName: rec.team?.name ?? null,
        teamShortName: rec.team?.short_name ?? null,
        achievedOn: rec.achieved_on,
      })
    }

    // Team records
    const { data: teamRecs } = await supabase
      .from("team_records")
      .select(`
        record_type, value_numeric, value_display, achieved_on,
        team:teams!team_id(name, short_name)
      `)
      .in("season_id", seasonIds)

    const teamLabels: Record<string, string> = {
      highest_team_total: "Highest Team Total",
      lowest_team_total: "Lowest Team Total",
      biggest_win_by_runs: "Biggest Win by Runs",
      biggest_win_by_wickets: "Biggest Win by Wickets",
    }

    type TeamRecRow = {
      record_type: string
      value_numeric: number
      value_display: string | null
      achieved_on: string | null
      team: { name: string; short_name: string } | null
    }

    const teamMap = new Map<string, TeamRecRow>()
    for (const r of (teamRecs ?? []) as unknown as TeamRecRow[]) {
      const existing = teamMap.get(r.record_type)
      if (r.record_type === "lowest_team_total") {
        if (!existing || r.value_numeric < existing.value_numeric) {
          teamMap.set(r.record_type, r)
        }
      } else {
        if (!existing || r.value_numeric > existing.value_numeric) {
          teamMap.set(r.record_type, r)
        }
      }
    }

    for (const [type, rec] of teamMap) {
      records.push({
        recordType: type,
        label: teamLabels[type] ?? type.replace(/_/g, " "),
        valueDisplay: rec.value_display,
        valueNumeric: rec.value_numeric,
        playerName: null,
        teamName: rec.team?.name ?? null,
        teamShortName: rec.team?.short_name ?? null,
        achievedOn: rec.achieved_on,
      })
    }

    // All-time batting leaders (most runs / most wickets)
    const { data: topBatter } = await supabase
      .from("player_league_batting_stats")
      .select("runs, player:players!player_id(full_name)")
      .eq("league_id", leagueId)
      .order("runs", { ascending: false })
      .limit(1)

    if (topBatter?.[0]) {
      const r = topBatter[0] as unknown as { runs: number; player: { full_name: string } }
      records.push({
        recordType: "most_runs_league",
        label: "Most Runs (All-Time)",
        valueDisplay: String(r.runs),
        valueNumeric: r.runs,
        playerName: r.player.full_name,
        teamName: null,
        teamShortName: null,
        achievedOn: null,
      })
    }

    const { data: topBowler } = await supabase
      .from("player_league_bowling_stats")
      .select("wickets, player:players!player_id(full_name)")
      .eq("league_id", leagueId)
      .order("wickets", { ascending: false })
      .limit(1)

    if (topBowler?.[0]) {
      const r = topBowler[0] as unknown as { wickets: number; player: { full_name: string } }
      records.push({
        recordType: "most_wickets_league",
        label: "Most Wickets (All-Time)",
        valueDisplay: String(r.wickets),
        valueNumeric: r.wickets,
        playerName: r.player.full_name,
        teamName: null,
        teamShortName: null,
        achievedOn: null,
      })
    }

    return records
  },
  ["league-all-time-records"],
  { revalidate: 86400 }
)

export const getSeasonHistories = unstable_cache(
  async (leagueId: string): Promise<SeasonHistoryEntry[]> => {
    const supabase = createServerClient()

    const { data: seasons } = await supabase
      .from("seasons")
      .select(`
        id, label, status, number_of_teams, current_champion_id,
        champion:teams!current_champion_id(name, short_name, logo_url, slug)
      `)
      .eq("league_id", leagueId)
      .order("label", { ascending: false })

    type SeasonRow = {
      id: string
      label: string
      status: string
      number_of_teams: number | null
      current_champion_id: string | null
      champion: { name: string; short_name: string; logo_url: string | null; slug: string } | null
    }
    const seasonRows = (seasons ?? []) as unknown as SeasonRow[]

    const seasonIds = seasonRows.map((s) => s.id)
    if (seasonIds.length === 0) return []

    // Runners-up
    const { data: runnersUp } = await supabase
      .from("season_points_table")
      .select("season_id, team:teams!team_id(name, short_name, logo_url, slug)")
      .in("season_id", seasonIds)
      .eq("position", 2)

    type RURow = { season_id: string; team: { name: string; short_name: string; logo_url: string | null; slug: string } }
    const ruMap = new Map<string, RURow["team"]>()
    for (const r of (runnersUp ?? []) as unknown as RURow[]) {
      ruMap.set(r.season_id, r.team)
    }

    // Match counts
    const { data: matchCounts } = await supabase
      .from("league_season_statistics")
      .select("season_id, matches_played")
      .in("season_id", seasonIds)

    type MCRow = { season_id: string; matches_played: number }
    const mcMap = new Map<string, number>()
    for (const r of (matchCounts ?? []) as MCRow[]) {
      mcMap.set(r.season_id, r.matches_played)
    }

    // Top run scorer per season
    const { data: topBatters } = await supabase
      .from("player_season_batting_stats")
      .select("season_id, runs, player:players!player_id(full_name)")
      .in("season_id", seasonIds)
      .order("runs", { ascending: false })

    type BatRow = { season_id: string; runs: number; player: { full_name: string } }
    const topBatMap = new Map<string, { name: string; runs: number }>()
    for (const r of (topBatters ?? []) as unknown as BatRow[]) {
      if (!topBatMap.has(r.season_id)) {
        topBatMap.set(r.season_id, { name: r.player.full_name, runs: r.runs })
      }
    }

    // Top wicket taker per season
    const { data: topBowlers } = await supabase
      .from("player_season_bowling_stats")
      .select("season_id, wickets, player:players!player_id(full_name)")
      .in("season_id", seasonIds)
      .order("wickets", { ascending: false })

    type BowlRow = { season_id: string; wickets: number; player: { full_name: string } }
    const topBowlMap = new Map<string, { name: string; wickets: number }>()
    for (const r of (topBowlers ?? []) as unknown as BowlRow[]) {
      if (!topBowlMap.has(r.season_id)) {
        topBowlMap.set(r.season_id, { name: r.player.full_name, wickets: r.wickets })
      }
    }

    return seasonRows.map((s) => ({
      seasonLabel: s.label,
      seasonStatus: s.status,
      champion: s.champion,
      runnerUp: ruMap.get(s.id) ?? null,
      teamsCount: s.number_of_teams,
      matchesPlayed: mcMap.get(s.id) ?? 0,
      topRunScorer: topBatMap.get(s.id) ?? null,
      topWicketTaker: topBowlMap.get(s.id) ?? null,
    }))
  },
  ["season-histories"],
  { revalidate: 86400 }
)
