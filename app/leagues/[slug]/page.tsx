import { Fragment } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import {
  ArrowRight,
  Trophy,
  Users,
  MapPin,
  Zap,
  Target,
  TrendingUp,
  Award,
  Swords,
  Crosshair,
  Shield,
  Star,
  CircleDot,
  Globe,
} from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { cn, focusRing } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  getAllLeagues,
  getSeasonMatches,
  getPointsTable,
  getSeasonPointsConfig,
  getMostRunsEntries,
  getMostWicketsEntries,
  getSeasonTeams,
  getSeasonVenues,
  getLeagueNews,
  getSeasonMatchCount,
  getSeasonPlayerCount,
  getChampionTeam,
  getSeasonAggregateStats,
  getSeasonLeaders,
  getFeaturedMatch,
} from "@/lib/supabase/league-queries"
import type { MatchRow, InningsRow, VenueRow } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "./_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { formatMatchResult, formatDate } from "./_lib/helpers"

export const revalidate = 604800

export async function generateStaticParams() {
  try {
    const leagues = await getAllLeagues()
    return leagues.map((l) => ({ slug: l.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const ctx = await getLeagueContext(slug)
  if (!ctx) return { title: "League not found | CricCity" }
  const { league } = ctx
  return {
    title: `${league.name} — Schedule, Points Table, Stats | CricCity`,
    description:
      league.description ??
      `${league.name} — fixtures, results, points table, stats and news on CricCity.`,
    openGraph: {
      title: `${league.name} | CricCity`,
      description: league.description ?? `Everything about ${league.name} on CricCity.`,
      url: `${SITE_URL}/leagues/${slug}`,
      siteName: SITE_NAME,
      type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
    },
    twitter: { card: "summary_large_image", site: TWITTER_HANDLE },
    alternates: { canonical: `${SITE_URL}/leagues/${slug}` },
  }
}

/* ─── Shared UI helpers ─── */

function SectionLink({
  href,
  label = "View all",
  className,
}: {
  href: string
  label?: string
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-transparent px-3 py-2 text-body-sm font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover active:bg-surface-active",
        focusRing,
        className
      )}
    >
      {label}
      <ArrowRight className="size-3.5" aria-hidden="true" />
    </Link>
  )
}

function SectionHeading({
  title,
  href,
  linkLabel,
  className,
}: {
  title: string
  href?: string
  linkLabel?: string
  className?: string
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <div className="flex items-center gap-3">
        <span className="h-7 w-1.5 rounded-full bg-grad-brand" aria-hidden="true" />
        <h2 className="font-display text-h3 font-extrabold tracking-tight text-text-primary sm:text-h2">{title}</h2>
      </div>
      {href && <SectionLink href={href} label={linkLabel} className="hidden sm:inline-flex" />}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd className="text-right text-body-sm font-medium text-text-primary">{value}</dd>
    </div>
  )
}

function LinkRow({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-hover"
    >
      <span className="flex items-center gap-3">
        <span className="flex size-8 items-center justify-center rounded-md bg-background-secondary">{icon}</span>
        <span className="text-body-sm font-medium text-text-primary">{label}</span>
      </span>
      <ArrowRight className="size-4 text-text-muted" />
    </a>
  )
}

function HorizontalScroll({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("scrollbar-hide -mx-4 flex gap-3 overflow-x-auto px-4 sm:-mx-0 sm:px-0", className)}>
      {children}
    </div>
  )
}

const teamLogoSizeClasses = { sm: "size-6", md: "size-8", lg: "size-10" }
const teamLogoTextClasses = { sm: "text-[8px]", md: "text-[10px]", lg: "text-caption" }

function LeagueTeamLogo({
  name,
  shortName,
  logoUrl,
  size = "md",
  bordered = true,
}: {
  name: string
  shortName: string
  logoUrl: string | null
  size?: "sm" | "md" | "lg"
  bordered?: boolean
}) {
  return (
    <TeamLogo
      name={name}
      shortName={shortName}
      logoUrl={logoUrl}
      containerClassName={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full", bordered && "border border-border bg-background-secondary", teamLogoSizeClasses[size])}
      fallbackClassName={cn("flex shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary font-semibold text-text-muted", teamLogoSizeClasses[size], teamLogoTextClasses[size])}
      imgClassName={cn("size-full object-contain", bordered && "p-0.5")}
      imgWidth={40}
      imgHeight={40}
    />
  )
}

function formatScore(runs: number, wickets: number, overs: string | null): string {
  const score = `${runs}/${wickets}`
  return overs ? `${score} (${overs})` : score
}

function formatSeasonDates(start: string | null, end: string | null): string {
  if (!start) return ""
  const fmt = (d: string) => {
    const date = new Date(d)
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  }
  if (!end) return fmt(start)
  return `${fmt(start)} – ${fmt(end)}`
}

/* ═══════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════ */

export default async function LeagueOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const ctx = await getLeagueContext(slug)
  if (!ctx) notFound()

  const { league, seasons, currentSeason, seasonId, basePath } = ctx
  const s = currentSeason?.slug ? `/${currentSeason.slug}` : ""

  const [
    upcomingFixtures,
    pointsTable,
    mostRuns,
    mostWickets,
    teams,
    venues,
    news,
    matchCount,
    playerCount,
    champion,
    aggStats,
    leaders,
    featured,
    pointsConfig,
  ] = await Promise.all([
    seasonId ? getSeasonMatches(seasonId, "upcoming", 4) : Promise.resolve([]),
    seasonId ? getPointsTable(seasonId) : Promise.resolve([]),
    seasonId ? getMostRunsEntries(seasonId, 5) : Promise.resolve([]),
    seasonId ? getMostWicketsEntries(seasonId, 5) : Promise.resolve([]),
    seasonId ? getSeasonTeams(seasonId) : Promise.resolve([]),
    seasonId ? getSeasonVenues(seasonId) : Promise.resolve([]),
    getLeagueNews(league.id, seasonId, 3),
    seasonId ? getSeasonMatchCount(seasonId) : Promise.resolve(0),
    seasonId ? getSeasonPlayerCount(seasonId) : Promise.resolve(0),
    currentSeason?.current_champion_id
      ? getChampionTeam(currentSeason.current_champion_id)
      : Promise.resolve(null),
    seasonId ? getSeasonAggregateStats(seasonId) : Promise.resolve(null),
    seasonId ? getSeasonLeaders(seasonId) : Promise.resolve([]),
    seasonId ? getFeaturedMatch(seasonId) : Promise.resolve(null),
    seasonId ? getSeasonPointsConfig(seasonId, league.id) : Promise.resolve(null),
  ])

  const qualSpots = pointsConfig?.playoff_qualification_spots ?? 4
  const previousSeasons = seasons.filter((ss) => ss.id !== currentSeason?.id).slice(0, 5)

  return (
    <>
      <h1 className="sr-only">{league.name} {currentSeason?.label ?? ""} — Schedule, Points Table, Stats & Results</h1>
      {/* ═══════ 2. TOURNAMENT STATS ═══════ */}
      {aggStats && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Tournament Overview" />
            <div className="mt-5 flex flex-col items-center gap-6">
              {/* Matches — full width, centered */}
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                  <CircleDot className="size-3.5 text-blue-500" />
                  <span>Matches</span>
                </div>
                <p className="mt-1 text-h1 font-bold text-text-primary">{matchCount}</p>
              </div>

              {/* 2-column grid */}
              <div className="grid w-full max-w-md grid-cols-2 gap-y-5 gap-x-8">
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Shield className="size-3.5 text-indigo-500" />
                    <span>Teams</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{teams.length || currentSeason?.number_of_teams || 0}</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Users className="size-3.5 text-sky-500" />
                    <span>Players</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{playerCount}</p>
                </div>

                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <TrendingUp className="size-3.5 text-emerald-500" />
                    <span>Runs</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.totalRuns.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Target className="size-3.5 text-red-500" />
                    <span>Wickets</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.totalWickets}</p>
                </div>

                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Crosshair className="size-3.5 text-green-500" />
                    <span>Fours</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.totalFours}</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Zap className="size-3.5 text-amber-500" />
                    <span>Sixes</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.totalSixes}</p>
                </div>

                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Star className="size-3.5 text-yellow-500" />
                    <span>Half-centuries</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.totalFifties}</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Award className="size-3.5 text-amber-500" />
                    <span>Centuries</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.totalCenturies}</p>
                </div>

                {aggStats.highestScore && (
                  <div className="text-center">
                    <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                      <Award className="size-3.5 text-orange-cap" />
                      <span>Highest Score</span>
                    </div>
                    <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.highestScore.value}</p>
                    <p className="mt-0.5 text-caption text-text-muted">{aggStats.highestScore.playerName} ({aggStats.highestScore.teamShortName})</p>
                  </div>
                )}
                {aggStats.bestBowling && (
                  <div className="text-center">
                    <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                      <Swords className="size-3.5 text-purple-cap" />
                      <span>Best Bowling</span>
                    </div>
                    <p className="mt-0.5 text-h3 font-bold text-text-primary">{aggStats.bestBowling.wickets}/{aggStats.bestBowling.runs}</p>
                    <p className="mt-0.5 text-caption text-text-muted">{aggStats.bestBowling.playerName} ({aggStats.bestBowling.teamShortName})</p>
                  </div>
                )}
              </div>

              {/* Champions — full width, centered */}
              {champion && (
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <Trophy className="size-3.5 text-amber-500" />
                    <span>Defending Champions</span>
                  </div>
                  <p className="mt-1 text-h2 font-bold text-text-primary">{champion.short_name}</p>
                </div>
              )}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 3. FEATURED MATCH ═══════ */}
      {featured && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading
              title={featured.match.status === "completed" ? "Latest Result" : "Today's Match"}
              href={`${basePath}/matches${s}`}
              linkLabel="All matches"
            />
            <div className="mt-5">
              {featured.match.status === "completed" || featured.match.status === "live" ? (
                <FeaturedMatchCard match={featured.match} innings={featured.innings} basePath={basePath} season={s} />
              ) : (
                <UpcomingCard match={featured.match} />
              )}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 4. MOST RUNS ═══════ */}
      {mostRuns.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Orange Cap" href={`${basePath}/stats/most-runs/${currentSeason?.slug ?? ""}`} linkLabel="View all" />
            <div className="mt-5">
              <HorizontalScroll>
                {mostRuns.map((entry, i) => (
                  <CapCard
                    key={entry.player.id}
                    rank={i + 1}
                    playerName={entry.player.full_name}
                    teamName={entry.team?.short_name ?? ""}
                    teamLogoUrl={entry.team?.logo_url ?? null}
                    mainValue={entry.runs}
                    mainLabel="Runs"
                    accent="orange"
                    stats={[
                      { label: "Mat", value: entry.matches },
                      { label: "Inn", value: entry.innings },
                      { label: "Avg", value: entry.average != null ? Number(entry.average).toFixed(2) : "-" },
                      { label: "SR", value: entry.strike_rate != null ? Number(entry.strike_rate).toFixed(1) : "-" },
                    ]}
                  />
                ))}
              </HorizontalScroll>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 5. PURPLE CAP ═══════ */}
      {mostWickets.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Purple Cap" href={`${basePath}/stats/most-wickets/${currentSeason?.slug ?? ""}`} linkLabel="View all" />
            <div className="mt-5">
              <HorizontalScroll>
                {mostWickets.map((entry, i) => (
                  <CapCard
                    key={entry.player.id}
                    rank={i + 1}
                    playerName={entry.player.full_name}
                    teamName={entry.team?.short_name ?? ""}
                    teamLogoUrl={entry.team?.logo_url ?? null}
                    mainValue={entry.wickets}
                    mainLabel="Wkts"
                    accent="purple"
                    stats={[
                      { label: "Mat", value: entry.matches },
                      { label: "Inn", value: entry.innings },
                      { label: "Avg", value: entry.average != null ? Number(entry.average).toFixed(2) : "-" },
                      { label: "Econ", value: entry.economy != null ? Number(entry.economy).toFixed(2) : "-" },
                    ]}
                  />
                ))}
              </HorizontalScroll>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 5.5 TOURNAMENT LEADERS ═══════ */}
      {leaders.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Tournament Leaders" href={`${basePath}/stats/${currentSeason?.slug ?? ""}`} linkLabel="All stats" />
            <div className="mt-5">
              <HorizontalScroll>
                {leaders.map((leader) => {
                  const iconMap: Record<string, React.ReactNode> = {
                    "Most Sixes": <Zap className="size-4 text-amber-500" />,
                    "Most Fours": <Crosshair className="size-4 text-green-500" />,
                    "Highest Score": <Award className="size-4 text-orange-cap" />,
                    "Best Bowling": <Swords className="size-4 text-purple-cap" />,
                    "Best Strike Rate": <TrendingUp className="size-4 text-emerald-500" />,
                    "Best Economy": <Target className="size-4 text-red-500" />,
                  }
                  return (
                  <div
                    key={leader.label}
                    className="flex w-64 shrink-0 flex-col rounded-xl border border-border bg-surface p-4 sm:w-72"
                  >
                    <div className="flex items-center gap-2">
                      {iconMap[leader.label] ?? <Star className="size-4 text-text-muted" />}
                      <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">{leader.label}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {leader.teamLogoUrl && (
                          <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={leader.teamLogoUrl} alt={leader.teamShortName} width={20} height={20} className="size-full object-contain" />
                          </div>
                        )}
                        <p className="truncate text-body font-semibold text-text-primary">{leader.playerName}</p>
                      </div>
                      <p className="shrink-0 text-h3 font-bold tabular-nums text-text-primary">{leader.value}</p>
                    </div>
                  </div>
                  )
                })}
              </HorizontalScroll>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 6. POINTS TABLE ═══════ */}
      {pointsTable.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Points Table" href={`${basePath}/points-table${s}`} linkLabel="Full table" />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-body-sm">
                <thead>
                  <tr className="border-b border-border bg-background-secondary text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:text-table-header">
                    <th className="w-8 py-2.5 text-center sm:w-10 sm:px-3 sm:py-3">#</th>
                    <th className="py-2.5 pl-2 text-left sm:px-3 sm:py-3">Team</th>
                    <th className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">P</th>
                    <th className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">W</th>
                    <th className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">L</th>
                    <th className="px-1.5 py-2.5 text-right sm:px-3 sm:py-3">Pts</th>
                    <th className="px-1.5 py-2.5 text-right sm:px-3 sm:py-3 sm:pr-4">NRR</th>
                  </tr>
                </thead>
                <tbody>
                  {pointsTable.map((row, i) => {
                    const pos = row.position ?? i + 1
                    const isQualCutoff = pos === qualSpots
                    return (
                      <Fragment key={row.team.id}>
                      <tr className="border-b border-border-subtle last:border-0">
                        <td className="w-8 py-2.5 text-center text-table-cell font-semibold text-text-muted sm:w-10 sm:px-3 sm:py-3">{pos}</td>
                        <td className="py-2.5 pl-2 sm:px-3 sm:py-3">
                          <div className="flex items-center gap-2">
                            <LeagueTeamLogo name={row.team.name} shortName={row.team.short_name} logoUrl={row.team.logo_url} size="sm" bordered={false} />
                            <span className="text-body-sm font-medium text-text-primary sm:hidden">{row.team.short_name}</span>
                            <span className="hidden text-body font-medium text-text-primary sm:inline">{row.team.name}</span>
                          </div>
                        </td>
                        <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell text-text-secondary sm:px-3 sm:py-3">{row.played}</td>
                        <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell font-medium text-emerald-600 dark:text-emerald-400 sm:px-3 sm:py-3">{row.won}</td>
                        <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell text-red-500 dark:text-red-400 sm:px-3 sm:py-3">{row.lost}</td>
                        <td className="px-1.5 py-2.5 text-right tabular-nums text-table-cell font-bold text-text-primary sm:px-3 sm:py-3">{row.points}</td>
                        <td className={cn("px-1.5 py-2.5 text-right tabular-nums text-table-cell font-medium sm:px-3 sm:py-3 sm:pr-4", row.net_run_rate >= 0 ? "text-success-text" : "text-danger-text")}>
                          {row.net_run_rate >= 0 ? "+" : ""}{row.net_run_rate.toFixed(3)}
                        </td>
                      </tr>
                      {isQualCutoff && (
                        <tr>
                          <td colSpan={7} className="py-0">
                            <div className="border-t-2 border-dashed border-emerald-500" />
                          </td>
                        </tr>
                      )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {pointsTable.some((_, i) => (pointsTable[i].position ?? i + 1) <= qualSpots) && (
              <div className="mt-3 flex items-center gap-2 text-caption text-text-muted">
                <span className="inline-block h-3 w-[14px] border-t-2 border-dashed border-emerald-500" />
                <span>Top {qualSpots} qualify for playoffs</span>
              </div>
            )}
          </Container>
        </Section>
      )}

      {/* ═══════ 7. TEAMS ═══════ */}
      {teams.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Teams" href={`${basePath}/teams${s}`} />
            <div className="mt-5">
              <HorizontalScroll>
                {teams.map((team) => (
                  <Link
                    key={team.id}
                    href={`/teams/${team.slug}`}
                    className={cn(
                      "flex w-28 shrink-0 flex-col items-center gap-3 rounded-xl border border-border bg-surface p-4 transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px sm:w-32",
                      focusRing
                    )}
                  >
                    <LeagueTeamLogo name={team.name} shortName={team.short_name} logoUrl={team.logo_url} size="lg" />
                    <span className="text-center text-body-sm font-medium text-text-primary">{team.short_name}</span>
                  </Link>
                ))}
              </HorizontalScroll>
            </div>
          </Container>
        </Section>
      )}


      {/* ═══════ 9. VENUES ═══════ */}
      {venues.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Venues" href={`${basePath}/venues${s}`} />
            <div className="mt-5">
              <HorizontalScroll>
                {venues.map((venue) => (
                  <VenueCard key={venue.id} venue={venue} basePath={basePath} season={s} />
                ))}
              </HorizontalScroll>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 10. UPCOMING FIXTURES ═══════ */}
      {upcomingFixtures.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Upcoming Fixtures" href={`${basePath}/fixtures${s}`} linkLabel="Full schedule" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {upcomingFixtures.map((match) => (
                <UpcomingCard key={match.id} match={match} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 11. PREVIOUS SEASONS ═══════ */}
      {previousSeasons.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Previous Seasons" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {previousSeasons.map((ss) => (
                <Link
                  key={ss.id}
                  href={`${basePath}/fixtures/${ss.slug}`}
                  className={cn(
                    "flex items-center justify-between rounded-xl border border-border bg-surface px-5 py-4 transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover",
                    focusRing
                  )}
                >
                  <div>
                    <p className="text-body font-semibold text-text-primary">{ss.label}</p>
                    {ss.start_date && (
                      <p className="mt-0.5 text-caption text-text-muted">{formatSeasonDates(ss.start_date, ss.end_date)}</p>
                    )}
                  </div>
                  <ArrowRight className="size-4 text-text-muted" />
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 12. NEWS ═══════ */}
      {news.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Latest News" href={`${basePath}/news${s}`} />
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className={cn(
                    "group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px",
                    focusRing
                  )}
                >
                  {item.cover_image_url && (
                    <div className="aspect-video overflow-hidden">
                      <Image
                        src={item.cover_image_url}
                        alt={item.title}
                        width={400}
                        height={225}
                        className="size-full object-cover transition-transform duration-moderate group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    {item.category && (
                      <Badge variant="primary" className="w-fit">{item.category}</Badge>
                    )}
                    <h3 className="line-clamp-2 text-body font-semibold text-text-primary group-hover:text-brand">
                      {item.title}
                    </h3>
                    {item.published_at && (
                      <p className="mt-auto text-caption text-text-muted">
                        {formatDate(item.published_at)}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ 12.5 LEAGUE INFORMATION ═══════ */}
      <Section className="py-6 md:py-10">
        <Container>
          <SectionHeading title="League Information" />
          <div className="mt-5 overflow-hidden rounded-xl border border-border bg-surface">
            <dl className="divide-y divide-border-subtle">
              <InfoRow label="League Name" value={league.name} />
              {league.short_name && <InfoRow label="Short Name" value={league.short_name} />}
              {league.administrator && <InfoRow label="Governing Body" value={league.administrator} />}
              {league.country && <InfoRow label="Country / Region" value={league.country} />}
              <InfoRow label="Sport" value="Cricket" />
              {league.format && <InfoRow label="Format" value={league.format.toUpperCase()} />}
              {league.founded && <InfoRow label="Founded" value={league.founded} />}
              {seasons.length > 0 && <InfoRow label="First Season" value={seasons[seasons.length - 1].label} />}
              {currentSeason && <InfoRow label="Current Season" value={currentSeason.label} />}
              <InfoRow
                label="Status"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        league.status === "active" ? "bg-success" : "bg-text-muted"
                      )}
                    />
                    <span className="capitalize">{league.status}</span>
                  </span>
                }
              />
            </dl>
          </div>

          {league.official_website && (
            <>
              <SectionHeading title="Official Links" className="mt-8" />
              <div className="mt-5 overflow-hidden rounded-xl border border-border bg-surface">
                <div className="divide-y divide-border-subtle">
                  <LinkRow
                    href={league.official_website}
                    icon={<Globe className="size-4 text-text-secondary" />}
                    label="Official Website"
                  />
                </div>
              </div>
            </>
          )}
        </Container>
      </Section>

      {/* ═══════ 13. TOURNAMENT INFO (SEO) ═══════ */}
      {league.description && (
        <Section className="py-6 md:py-10">
          <Container>
            <div className="mx-auto max-w-3xl">
              <h2 className="text-h3 font-bold tracking-tight text-text-primary">
                About {league.name}
              </h2>
              <div className="mt-4 space-y-4 text-body text-text-secondary leading-relaxed">
                <p>{league.description}</p>
                {currentSeason && (
                  <p>
                    The {currentSeason.label} season features {teams.length} teams competing across {matchCount} matches
                    at {venues.length} venues{league.country ? ` across ${league.country}` : ""}.
                    {champion && ` The defending champions are ${champion.short_name}.`}
                  </p>
                )}
              </div>
            </div>
          </Container>
        </Section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Leagues", href: "/leagues" },
            { name: league.name },
          ])),
        }}
      />
    </>
  )
}

/* ─── Section components ─── */


function FeaturedMatchCard({
  match,
  innings,
  basePath,
  season,
}: {
  match: MatchRow
  innings: InningsRow[]
  basePath: string
  season: string
}) {
  const teamAInnings = innings.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
  const teamBInnings = innings.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)
  const result = formatMatchResult(match)
  const isWinnerA = match.winner?.id === match.team_a.id
  const isWinnerB = match.winner?.id === match.team_b.id

  return (
    <Link
      href={`${basePath}/matches${season}/${match.slug ?? match.id}`}
      className={cn(
        "block overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-moderate ease-default hover:border-border-hover hover:shadow-lg hover:-translate-y-px",
        focusRing
      )}
    >
      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-body-sm font-semibold text-text-secondary">
            {match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : ((match.stage !== 'league' ? match.stage : null) ?? match.format)}
          </span>
          {match.match_time && (
            <span className="text-body-sm font-medium text-text-muted">
              {formatTime12h(match.match_time)}
            </span>
          )}
        </div>

        {/* Teams row */}
        <div className="mt-5 flex items-center gap-4 sm:gap-6">
          {/* Team A */}
          <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <LeagueTeamLogo name={match.team_a.name} shortName={match.team_a.short_name} logoUrl={match.team_a.logo_url} size="lg" />
            <span className="text-body-sm font-semibold text-text-primary sm:text-body">
              {match.team_a.short_name}
            </span>
            {teamAInnings && (
              <span className={cn("whitespace-nowrap text-h4 tabular-nums sm:text-h3", isWinnerA ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
                {formatScore(teamAInnings.total_runs, teamAInnings.total_wickets, teamAInnings.total_overs_display)}
              </span>
            )}
          </div>

          {/* VS divider */}
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background-secondary text-body-sm font-bold text-text-muted">
            VS
          </div>

          {/* Team B */}
          <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <LeagueTeamLogo name={match.team_b.name} shortName={match.team_b.short_name} logoUrl={match.team_b.logo_url} size="lg" />
            <span className="text-body-sm font-semibold text-text-primary sm:text-body">
              {match.team_b.short_name}
            </span>
            {teamBInnings && (
              <span className={cn("whitespace-nowrap text-h4 tabular-nums sm:text-h3", isWinnerB ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
                {formatScore(teamBInnings.total_runs, teamBInnings.total_wickets, teamBInnings.total_overs_display)}
              </span>
            )}
          </div>
        </div>

        {/* Result + Venue */}
        {(result || match.venue) && (
          <div className="mt-5 border-t border-border-subtle pt-4 text-center">
            {result && <p className="text-body-sm font-semibold text-text-primary">{result}</p>}
            {match.venue && (
              <p className="mt-1 flex items-center justify-center gap-1.5 text-body-sm text-text-secondary">
                <MapPin className="size-3.5 text-text-muted" />
                {match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}
              </p>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}

function formatTime12h(time: string): string {
  const [h, m] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function VenueCard({ venue, basePath, season }: { venue: VenueRow; basePath: string; season: string }) {
  return (
    <Link
      href={`${basePath}/venues${season}/${venue.slug}`}
      className={cn(
        "flex w-56 shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px sm:w-64",
        focusRing
      )}
    >
      <div className="flex aspect-[16/9] items-center justify-center bg-background-secondary">
        {venue.image_url ? (
          <Image src={venue.image_url} alt={venue.name} width={256} height={144} className="size-full object-cover" />
        ) : (
          <MapPin className="size-8 text-text-muted" />
        )}
      </div>
      <div className="p-3.5">
        <p className="truncate text-body-sm font-semibold text-text-primary">{venue.name}</p>
        <div className="mt-1 flex items-center justify-between text-caption text-text-muted">
          <span>{venue.city}</span>
          {venue.capacity && <span>{Number(venue.capacity).toLocaleString()}</span>}
        </div>
      </div>
    </Link>
  )
}

function UpcomingCard({ match }: { match: MatchRow }) {
  return (
    <div className={cn(
      "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
      "hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none"
    )}>
      {/* Row 1: Match number + time */}
      <div className="flex items-center justify-between">
        <span className="text-caption font-semibold text-text-secondary">
          {match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : ((match.stage !== 'league' ? match.stage : null) ?? match.format)}
        </span>
        {match.match_time && (
          <span className="text-caption font-medium text-text-muted">
            {formatTime12h(match.match_time)}
          </span>
        )}
      </div>

      {/* Teams */}
      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <LeagueTeamLogo name={match.team_a.name} shortName={match.team_a.short_name} logoUrl={match.team_a.logo_url} size="md" />
          <p className="truncate text-body font-medium text-text-primary">
            {match.team_a.name}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <LeagueTeamLogo name={match.team_b.name} shortName={match.team_b.short_name} logoUrl={match.team_b.logo_url} size="md" />
          <p className="truncate text-body font-medium text-text-primary">
            {match.team_b.name}
          </p>
        </div>
      </div>

      {/* Venue */}
      {match.venue && (
        <div className="mt-3 flex items-center gap-1.5 border-t border-border-subtle pt-3 text-body-sm text-text-secondary">
          <MapPin className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="truncate">{match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}</span>
        </div>
      )}
    </div>
  )
}

function CapCard({
  rank,
  playerName,
  teamName,
  teamLogoUrl,
  mainValue,
  mainLabel,
  accent,
  stats,
}: {
  rank: number
  playerName: string
  teamName: string
  teamLogoUrl: string | null
  mainValue: number | string
  mainLabel: string
  accent: "orange" | "purple"
  stats: { label: string; value: string | number }[]
}) {
  const isFirst = rank === 1
  const accentBorder = accent === "orange" ? "border-orange-cap/40" : "border-purple-cap/40"
  const badgeBg = isFirst
    ? accent === "orange" ? "bg-orange-cap text-white" : "bg-purple-cap text-white"
    : "bg-background-secondary text-text-muted"
  const valueColor = accent === "orange" ? "text-orange-cap" : "text-purple-cap"

  return (
    <div className={cn("flex w-72 shrink-0 flex-col rounded-xl border bg-surface sm:w-80", accentBorder)}>
      {/* Top: rank badge + player + value */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-body-lg font-bold", badgeBg)}>
          {rank}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-body font-bold text-text-primary">{playerName}</p>
          <div className="mt-0.5 flex items-center gap-1.5">
            {teamLogoUrl && (
              <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={teamLogoUrl} alt={teamName} width={20} height={20} className="size-full object-contain" />
              </div>
            )}
            <span className="text-body-sm text-text-muted">{teamName}</span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className={cn("text-h3 font-bold tabular-nums", valueColor)}>{mainValue}</p>
          <p className="text-caption text-text-muted">{mainLabel}</p>
        </div>
      </div>

      {/* Bottom: extra stats */}
      <div className="flex border-t border-border/50 px-4 py-3">
        {stats.map((s) => (
          <div key={s.label} className="flex-1 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">{s.label}</p>
            <p className="mt-0.5 text-body-sm font-bold tabular-nums text-text-primary">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
