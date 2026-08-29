export type RankingFormat = "test" | "odi" | "t20i"
export type RankingCategory = "teams" | "batting" | "bowling" | "all-rounders"

export interface TeamRanking {
  rank: number
  team: string
  shortName: string
  country: string
  countryCode: string
  logoUrl?: string | null
  matches: number
  points: number
  rating: number
}

export interface PlayerRanking {
  rank: number
  name: string
  country: string
  countryCode: string
  teamLogoUrl?: string | null
  points: number
}

export const FORMAT_LABELS: Record<RankingFormat, string> = {
  test: "Test",
  odi: "ODI",
  t20i: "T20I",
}

export const CATEGORY_LABELS: Record<RankingCategory, string> = {
  teams: "Teams",
  batting: "Batting",
  bowling: "Bowling",
  "all-rounders": "All-Rounders",
}

export const RANKING_FORMATS: RankingFormat[] = ["test", "odi", "t20i"]
export const RANKING_CATEGORIES: RankingCategory[] = ["teams", "batting", "bowling", "all-rounders"]
