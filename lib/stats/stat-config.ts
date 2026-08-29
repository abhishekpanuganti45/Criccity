import { STAT_QUALIFICATIONS } from "./qualifications"

export type StatCategory = "batting" | "bowling"

export interface StatColumnDef {
  key: string
  label: string
}

export interface StatConfig {
  slug: string
  title: string
  category: StatCategory
  hubDescription: string
  valueUnit: string
  columns: StatColumnDef[]
  relatedSlugs: string[]
  leaderKey: string
  queryType: "batting" | "bowling" | "maidens" | "dots"
  orderBy: string
  ascending: boolean
  limit: number
  filters?: {
    minInnings?: number
    minBalls?: number
    gtZero?: string
  }
}

export const BATTING_STAT_CONFIGS: StatConfig[] = [
  {
    slug: "most-runs",
    title: "Most Runs",
    category: "batting",
    hubDescription: "Top run scorers",
    valueUnit: "runs",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "runs", label: "Runs" },
    ],
    relatedSlugs: ["most-sixes", "most-fours", "highest-strike-rate", "most-fifties", "most-centuries", "highest-individual-score"],
    leaderKey: "mostRuns",
    queryType: "batting",
    orderBy: "runs",
    ascending: false,
    limit: 50,
  },
  {
    slug: "most-sixes",
    title: "Most Sixes",
    category: "batting",
    hubDescription: "Top six hitters",
    valueUnit: "sixes",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "sixes", label: "6s" },
    ],
    relatedSlugs: ["most-runs", "most-fours", "highest-strike-rate", "highest-individual-score"],
    leaderKey: "mostSixes",
    queryType: "batting",
    orderBy: "sixes",
    ascending: false,
    limit: 50,
  },
  {
    slug: "most-fours",
    title: "Most Fours",
    category: "batting",
    hubDescription: "Top boundary hitters",
    valueUnit: "fours",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "fours", label: "4s" },
    ],
    relatedSlugs: ["most-runs", "most-sixes", "highest-strike-rate", "highest-individual-score"],
    leaderKey: "mostFours",
    queryType: "batting",
    orderBy: "fours",
    ascending: false,
    limit: 50,
  },
  {
    slug: "highest-strike-rate",
    title: "Highest Strike Rate",
    category: "batting",
    hubDescription: "Fastest scorers",
    valueUnit: "SR",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "runs", label: "Runs" },
      { key: "balls_faced", label: "Balls" },
      { key: "strike_rate", label: "SR" },
    ],
    relatedSlugs: ["most-runs", "most-sixes", "most-fours", "highest-individual-score"],
    leaderKey: "highestStrikeRate",
    queryType: "batting",
    orderBy: "strike_rate",
    ascending: false,
    limit: 50,
    filters: {
      minInnings: STAT_QUALIFICATIONS.highestStrikeRateMinInnings,
      minBalls: STAT_QUALIFICATIONS.highestStrikeRateMinBalls,
    },
  },
  {
    slug: "most-fifties",
    title: "Most Fifties",
    category: "batting",
    hubDescription: "Half-century leaders",
    valueUnit: "fifties",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "fifties", label: "50s" },
    ],
    relatedSlugs: ["most-runs", "most-centuries", "highest-individual-score"],
    leaderKey: "mostFifties",
    queryType: "batting",
    orderBy: "fifties",
    ascending: false,
    limit: 50,
    filters: { gtZero: "fifties" },
  },
  {
    slug: "most-centuries",
    title: "Most Centuries",
    category: "batting",
    hubDescription: "Century leaders",
    valueUnit: "centuries",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "hundreds", label: "100s" },
    ],
    relatedSlugs: ["most-runs", "most-fifties", "highest-individual-score"],
    leaderKey: "mostHundreds",
    queryType: "batting",
    orderBy: "hundreds",
    ascending: false,
    limit: 50,
    filters: { gtZero: "hundreds" },
  },
  {
    slug: "highest-individual-score",
    title: "Highest Individual Score",
    category: "batting",
    hubDescription: "Top individual knocks",
    valueUnit: "runs",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "high_score", label: "HS" },
    ],
    relatedSlugs: ["most-runs", "most-sixes", "most-fours", "highest-strike-rate"],
    leaderKey: "highestScore",
    queryType: "batting",
    orderBy: "high_score",
    ascending: false,
    limit: 50,
  },
]

export const BOWLING_STAT_CONFIGS: StatConfig[] = [
  {
    slug: "most-wickets",
    title: "Most Wickets",
    category: "bowling",
    hubDescription: "Top wicket takers",
    valueUnit: "wickets",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "wickets", label: "Wkts" },
    ],
    relatedSlugs: ["best-economy", "best-bowling-figures", "most-four-wicket-hauls", "most-five-wicket-hauls", "most-maidens"],
    leaderKey: "mostWickets",
    queryType: "bowling",
    orderBy: "wickets",
    ascending: false,
    limit: 50,
  },
  {
    slug: "best-economy",
    title: "Best Economy",
    category: "bowling",
    hubDescription: "Most economical bowlers",
    valueUnit: "economy",
    columns: [
      { key: "overs", label: "Ov" },
      { key: "runs_conceded", label: "Runs" },
      { key: "wickets", label: "Wkts" },
      { key: "economy", label: "Econ" },
    ],
    relatedSlugs: ["most-wickets", "best-bowling-figures", "most-maidens"],
    leaderKey: "bestEconomy",
    queryType: "bowling",
    orderBy: "economy",
    ascending: true,
    limit: 50,
    filters: {
      minInnings: STAT_QUALIFICATIONS.bestEconomyMinInnings,
      minBalls: STAT_QUALIFICATIONS.bestEconomyMinBalls,
    },
  },
  {
    slug: "best-bowling-figures",
    title: "Best Bowling Figures",
    category: "bowling",
    hubDescription: "Best single-innings bowling",
    valueUnit: "figures",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "wickets", label: "Wkts" },
      { key: "best_figures", label: "BBI" },
    ],
    relatedSlugs: ["most-wickets", "best-economy", "most-four-wicket-hauls", "most-five-wicket-hauls"],
    leaderKey: "bestFigures",
    queryType: "bowling",
    orderBy: "best_bowling_wickets",
    ascending: false,
    limit: 50,
    filters: { gtZero: "best_bowling_wickets" },
  },
  {
    slug: "most-four-wicket-hauls",
    title: "Most 4-Wicket Hauls",
    category: "bowling",
    hubDescription: "4-wicket haul leaders",
    valueUnit: "hauls",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "four_wicket_hauls", label: "4WH" },
    ],
    relatedSlugs: ["most-wickets", "most-five-wicket-hauls", "best-bowling-figures"],
    leaderKey: "mostFourWicketHauls",
    queryType: "bowling",
    orderBy: "four_wicket_hauls",
    ascending: false,
    limit: 50,
    filters: { gtZero: "four_wicket_hauls" },
  },
  {
    slug: "most-five-wicket-hauls",
    title: "Most 5-Wicket Hauls",
    category: "bowling",
    hubDescription: "5-wicket haul leaders",
    valueUnit: "hauls",
    columns: [
      { key: "matches", label: "Mat" },
      { key: "five_wicket_hauls", label: "5WH" },
    ],
    relatedSlugs: ["most-wickets", "most-four-wicket-hauls", "best-bowling-figures"],
    leaderKey: "mostFiveWicketHauls",
    queryType: "bowling",
    orderBy: "five_wicket_hauls",
    ascending: false,
    limit: 50,
    filters: { gtZero: "five_wicket_hauls" },
  },
  {
    slug: "most-dots",
    title: "Most Dots",
    category: "bowling",
    hubDescription: "Top dot-ball bowlers",
    valueUnit: "dots",
    columns: [
      { key: "balls_bowled", label: "Balls" },
      { key: "dots", label: "Dots" },
    ],
    relatedSlugs: ["most-wickets", "best-economy", "most-maidens"],
    leaderKey: "mostDots",
    queryType: "dots",
    orderBy: "dots",
    ascending: false,
    limit: 50,
  },
  {
    slug: "most-maidens",
    title: "Most Maidens",
    category: "bowling",
    hubDescription: "Maiden over leaders",
    valueUnit: "maidens",
    columns: [
      { key: "maidens", label: "Maidens" },
    ],
    relatedSlugs: ["most-wickets", "best-economy", "most-dots"],
    leaderKey: "mostMaidens",
    queryType: "maidens",
    orderBy: "maidens",
    ascending: false,
    limit: 50,
  },
]

export const ALL_STAT_CONFIGS = [...BATTING_STAT_CONFIGS, ...BOWLING_STAT_CONFIGS]

export const STAT_CONFIG_MAP: Record<string, StatConfig> = {}
for (const c of ALL_STAT_CONFIGS) {
  STAT_CONFIG_MAP[c.slug] = c
}

export const ALL_STAT_SLUGS = Object.keys(STAT_CONFIG_MAP)
