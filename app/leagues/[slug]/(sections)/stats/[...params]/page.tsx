import type { Metadata } from "next"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { notFound } from "next/navigation"
import { BarChart3 } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import {
  getSeasonStatLeaders,
  getBattingLeaderboard,
  getBowlingLeaderboard,
  getMaidensLeaderboard,
  type SeasonStatLeaders,
  type BattingStatKey,
  type BowlingStatKey,
  type BattingLeaderboardRow,
  type BowlingLeaderboardRow,
} from "@/lib/supabase/league-queries"
import {
  BATTING_STAT_CONFIGS,
  BOWLING_STAT_CONFIGS,
  STAT_CONFIG_MAP,
  type StatConfig,
} from "@/lib/stats/stat-config"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { StatsHub } from "./stats-hub"
import { StatLeaderboard } from "./stat-leaderboard"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

type Params = Promise<{ slug: string; params: string[] }>

function parseParams(params: string[]): { season: string; statSlug: string | null } | null {
  if (params.length === 1) return { season: params[0], statSlug: null }
  if (params.length === 2) return { statSlug: params[0], season: params[1] }
  return null
}

// ─── Metadata ───────────────────────────────────────────────────────

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, params: segments } = await params
  const parsed = parseParams(segments)
  if (!parsed) return { title: "Not found | CricCity" }

  const ctx = await getLeagueContext(slug, parsed.season)
  if (!ctx) return { title: "League not found | CricCity" }
  const ln = ctx.league.short_name ?? ctx.league.name

  if (!parsed.statSlug) {
    const title = `${ln} ${parsed.season} Statistics — Player Rankings & Stats | CricCity`
    const description = `Complete batting and bowling statistics, leaderboards and player rankings for ${ln} ${parsed.season} on CricCity.`
    const url = `${SITE_URL}${ctx.basePath}/stats/${parsed.season}`
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
      twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
    }
  }

  const config = STAT_CONFIG_MAP[parsed.statSlug]
  if (!config) return { title: "Stat not found | CricCity" }

  const title = `${ln} ${parsed.season} ${config.title} - Player Rankings & Stats | CricCity`
  const description = `Check the ${ln} ${parsed.season} ${config.title.toLowerCase()} leaderboard, including player rankings, teams, matches and stats on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/stats/${parsed.statSlug}/${parsed.season}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

// ─── Hub helpers ────────────────────────────────────────────────────

interface HubStatItem {
  slug: string
  title: string
  hubDescription: string
  leaderName: string | null
  leaderValue: string | number | null
  valueUnit: string
}

function buildHubItems(
  configs: StatConfig[],
  leaders: SeasonStatLeaders,
  category: "batting" | "bowling"
): HubStatItem[] {
  return configs.map((c) => {
    const leader = category === "batting"
      ? leaders.batting[c.leaderKey as BattingStatKey] ?? null
      : leaders.bowling[c.leaderKey as BowlingStatKey] ?? null

    return {
      slug: c.slug,
      title: c.title,
      hubDescription: c.hubDescription,
      leaderName: leader?.player.full_name ?? null,
      leaderValue: leader?.value ?? null,
      valueUnit: c.valueUnit,
    }
  })
}

// ─── Leaderboard helpers ────────────────────────────────────────────

interface LeaderboardRow {
  playerName: string
  teamShortName: string
  teamLogoUrl: string | null
  values: Record<string, string | number>
}

function fmt(v: number | null, d = 2): string | number {
  return v != null ? Number(v).toFixed(d) : "-"
}

function ballsToOvers(b: number): string {
  return `${Math.floor(b / 6)}.${b % 6}`
}

function toBattingRow(r: BattingLeaderboardRow): LeaderboardRow {
  return {
    playerName: r.player.full_name,
    teamShortName: r.team?.short_name ?? "",
    teamLogoUrl: r.team?.logo_url ?? null,
    values: {
      matches: r.matches, innings: r.innings, runs: r.runs,
      balls_faced: r.balls_faced, fours: r.fours, sixes: r.sixes,
      fifties: r.fifties, hundreds: r.hundreds, high_score: r.high_score,
      not_outs: r.not_outs, strike_rate: fmt(r.strike_rate), average: fmt(r.average),
    },
  }
}

function toBowlingRow(r: BowlingLeaderboardRow): LeaderboardRow {
  return {
    playerName: r.player.full_name,
    teamShortName: r.team?.short_name ?? "",
    teamLogoUrl: r.team?.logo_url ?? null,
    values: {
      matches: r.matches, innings: r.innings, wickets: r.wickets,
      overs: ballsToOvers(r.balls_bowled), runs_conceded: r.runs_conceded,
      economy: fmt(r.economy), average: fmt(r.average),
      best_figures: r.best_bowling_wickets != null ? `${r.best_bowling_wickets}/${r.best_bowling_runs ?? 0}` : "-",
      four_wicket_hauls: r.four_wicket_hauls, five_wicket_hauls: r.five_wicket_hauls,
    },
  }
}

function toMaidensRow(r: { maidens: number; player: { full_name: string }; team: { short_name: string; logo_url: string | null } | null }): LeaderboardRow {
  return {
    playerName: r.player.full_name,
    teamShortName: r.team?.short_name ?? "",
    teamLogoUrl: r.team?.logo_url ?? null,
    values: { maidens: r.maidens },
  }
}

// ─── Page ───────────────────────────────────────────────────────────

export default async function StatsPage({ params }: { params: Params }) {
  const { slug, params: segments } = await params
  const parsed = parseParams(segments)
  if (!parsed) return notFound()

  const ctx = await getLeagueContext(slug, parsed.season)
  if (!ctx) return notFound()

  const leagueName = ctx.league.short_name ?? ctx.league.name

  // ── Hub page: /stats/{season} ─────────────────────────────────────
  if (!parsed.statSlug) {
    if (!ctx.seasonId) {
      return (
        <div className="w-full min-h-[60vh] px-4 pb-8 sm:px-6 lg:mx-auto lg:max-w-[1024px] lg:px-8 xl:max-w-[1280px] xl:px-10">
          <EmptyState
            icon={<BarChart3 />}
            title="Statistics aren't available yet"
            description="Player stats will appear here once matches have been played this season."
          />
        </div>
      )
    }

    const leaders = await getSeasonStatLeaders(ctx.seasonId)
    const battingItems = buildHubItems(BATTING_STAT_CONFIGS, leaders, "batting")
    const bowlingItems = buildHubItems(BOWLING_STAT_CONFIGS, leaders, "bowling")

    return (
      <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{leagueName} {parsed.season} Statistics — Player Rankings & Stats</h1>
      <div className="w-full min-h-[60vh] px-4 pb-8 sm:px-6 lg:mx-auto lg:max-w-[1024px] lg:px-8 xl:max-w-[1280px] xl:px-10">
        <StatsHub
          battingItems={battingItems}
          bowlingItems={bowlingItems}
          basePath={ctx.basePath}
          season={parsed.season}
        />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Leagues", href: "/leagues" },
            { name: ctx.league.name, href: ctx.basePath },
            { name: parsed.season },
            { name: "Stats" },
          ])),
        }}
      />
      </>
    )
  }

  // ── Individual stat page: /stats/{statSlug}/{season} ──────────────
  const config = STAT_CONFIG_MAP[parsed.statSlug]
  if (!config) return notFound()

  let rows: LeaderboardRow[] = []

  if (ctx.seasonId) {
    if (config.queryType === "batting") {
      const data = await getBattingLeaderboard(ctx.seasonId, config.orderBy, config.ascending, config.limit, config.filters)
      rows = data.map(toBattingRow)
    } else if (config.queryType === "bowling") {
      const data = await getBowlingLeaderboard(ctx.seasonId, config.orderBy, config.ascending, config.limit, config.filters)
      rows = data.map(toBowlingRow)
    } else if (config.queryType === "maidens") {
      const data = await getMaidensLeaderboard(ctx.seasonId, config.limit)
      rows = data.map(toMaidensRow)
    }
  }

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{leagueName} {config.title} — {parsed.season} {config.category === "batting" ? "Batting" : "Bowling"} Stats</h1>
    <div className="w-full min-h-[60vh]">
      <StatLeaderboard
        statSlug={parsed.statSlug}
        statTitle={config.title}
        statCategory={config.category}
        columns={config.columns}
        relatedSlugs={config.relatedSlugs}
        rows={rows}
        leagueName={leagueName}
        leagueSlug={slug}
        season={parsed.season}
        seasons={ctx.seasons.map((s) => s.label)}
        basePath={ctx.basePath}
      />
    </div>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Leagues", href: "/leagues" },
          { name: ctx.league.name, href: ctx.basePath },
          { name: parsed.season },
          { name: "Stats" },
          { name: config.title },
        ])),
      }}
    />
    </>
  )
}
