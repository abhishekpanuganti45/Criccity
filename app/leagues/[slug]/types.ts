/** Data interfaces for the League Overview template. All data is passed via props — no hardcoded values. */

export interface LeagueTeam {
  name: string
  shortName: string
  logoUrl?: string
  href?: string
}

export interface LeagueFixture {
  id: string
  teamA: LeagueTeam
  teamB: LeagueTeam
  date: string
  time?: string
  venue?: string
  matchNumber?: string
  format?: string
  status?: "upcoming" | "live" | "completed" | "delayed"
  href?: string
}

export interface LeagueMatch {
  id: string
  teamA: LeagueTeam & { score?: string; overs?: string }
  teamB: LeagueTeam & { score?: string; overs?: string }
  result?: string
  date: string
  venue?: string
  format?: string
  status?: "completed" | "live"
  href?: string
}

export interface PointsTableRow {
  position: number
  team: LeagueTeam
  played: number
  won: number
  lost: number
  noResult: number
  netRunRate: string
  points: number
  qualified?: boolean
  eliminated?: boolean
}

export interface CapEntry {
  rank: number
  playerName: string
  team: string
  matches: number
  value: number
  secondaryValue?: number
  secondaryLabel?: string
}

export interface LeagueVenue {
  name: string
  city: string
  country?: string
  capacity?: string
  imageUrl?: string
  href?: string
}

export interface LeagueNewsItem {
  headline: string
  summary?: string
  imageUrl?: string
  category?: string
  date?: string
  author?: string
  href?: string
}

export interface LeagueStat {
  label: string
  value: string | number
  icon?: React.ReactNode
}

export interface LeagueInfo {
  format?: string
  country?: string
  administrator?: string
  founded?: string
  currentChampion?: string
  numberOfTeams?: number | string
  officialWebsite?: string
}

export interface RelatedLink {
  title: string
  description?: string
  href: string
  icon?: React.ReactNode
}

export interface LeagueData {
  name: string
  slug: string
  description?: string
  logoUrl?: string
  accentColor?: string
  backgroundImageUrl?: string
  currentSeason?: string
  seasons?: { value: string; label: string }[]
  info?: LeagueInfo
  stats?: LeagueStat[]
  upcomingFixtures?: LeagueFixture[]
  recentMatches?: LeagueMatch[]
  pointsTable?: PointsTableRow[]
  mostRunsEntries?: CapEntry[]
  mostWicketsEntries?: CapEntry[]
  teams?: LeagueTeam[]
  venues?: LeagueVenue[]
  news?: LeagueNewsItem[]
  relatedLinks?: RelatedLink[]
}
