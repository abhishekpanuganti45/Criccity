import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BarChart3, CircleDot, Trophy, XCircle, Equal, TrendingUp, TrendingDown, Zap, Crosshair, Target, Gauge } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import {
  getTeamBySlug,
  getTeamOverallStats,
  getTeamSeasonStats,
} from "@/lib/supabase/team-queries"
import { breadcrumbJsonLd } from "@/lib/seo"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) return { title: "Team not found | CricCity" }
  const title = `${team.name} Statistics — Team Stats | CricCity`
  const description = `Team statistics, win/loss record, and performance data for ${team.name} on CricCity.`
  const url = `${SITE_URL}/teams/${slug}/stats`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamStatsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const [overall, seasonStats] = await Promise.all([
    getTeamOverallStats(team.id),
    getTeamSeasonStats(team.id),
  ])

  const hasData = overall.matches > 0 || seasonStats !== null

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{team.name} Statistics — Batting & Bowling Stats</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">Statistics</h2>

        {!hasData ? (
          <EmptyState
            className="mt-8"
            icon={<BarChart3 />}
            title="Statistics aren't available yet"
            description="Stats will appear here once matches are played."
          />
        ) : (
          <div className="mt-5 space-y-8">
            {/* Overall Record */}
            {overall.matches > 0 && (
              <div>
                <h3 className="mb-3 text-body font-bold uppercase tracking-wider text-text-muted">Overall Record</h3>
                <div className="flex flex-col items-center gap-6">
                  <div className="text-center">
                    <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                      <CircleDot className="size-3.5 text-blue-500" />
                      <span>Matches</span>
                    </div>
                    <p className="mt-1 text-h1 font-bold text-text-primary">{overall.matches}</p>
                  </div>
                  <div className="grid w-full max-w-md grid-cols-2 gap-y-5 gap-x-8">
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <Trophy className="size-3.5 text-emerald-500" />
                        <span>Wins</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-success-text">{overall.wins}</p>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <XCircle className="size-3.5 text-red-500" />
                        <span>Losses</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-danger-text">{overall.losses}</p>
                    </div>
                    {overall.ties > 0 && (
                      <div className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                          <Equal className="size-3.5 text-yellow-500" />
                          <span>Ties</span>
                        </div>
                        <p className="mt-0.5 text-h3 font-bold tabular-nums text-warning-text">{overall.ties}</p>
                      </div>
                    )}
                  </div>

                  {overall.winPercentage && (
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <BarChart3 className="size-3.5 text-amber-400" />
                        <span>Win %</span>
                      </div>
                      <p className="mt-0.5 text-h2 font-bold tabular-nums text-emerald-500">{overall.winPercentage}%</p>
                    </div>
                  )}

                  <div className="grid w-full max-w-md grid-cols-2 gap-y-5 gap-x-8">
                    {overall.highestScore && (
                      <div className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                          <TrendingUp className="size-3.5 text-emerald-500" />
                          <span>Highest Score</span>
                        </div>
                        <p className="mt-0.5 text-h3 font-bold tabular-nums text-success-text">{overall.highestScore}</p>
                      </div>
                    )}
                    {overall.lowestScore && (
                      <div className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                          <TrendingDown className="size-3.5 text-red-500" />
                          <span>Lowest Score</span>
                        </div>
                        <p className="mt-0.5 text-h3 font-bold tabular-nums text-danger-text">{overall.lowestScore}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Current Season Stats */}
            {seasonStats && (
              <div>
                <h3 className="mb-3 text-body font-bold uppercase tracking-wider text-text-muted">Current Season</h3>
                <div className="flex flex-col items-center gap-6">
                  <div className="grid w-full max-w-md grid-cols-2 gap-y-5 gap-x-8">
                    {seasonStats.highest_total != null && (
                      <div className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                          <TrendingUp className="size-3.5 text-emerald-500" />
                          <span>Highest Total</span>
                        </div>
                        <p className="mt-0.5 text-h3 font-bold tabular-nums text-success-text">{seasonStats.highest_total}</p>
                      </div>
                    )}
                    {seasonStats.lowest_total != null && (
                      <div className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                          <TrendingDown className="size-3.5 text-red-500" />
                          <span>Lowest Total</span>
                        </div>
                        <p className="mt-0.5 text-h3 font-bold tabular-nums text-danger-text">{seasonStats.lowest_total}</p>
                      </div>
                    )}
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <Zap className="size-3.5 text-amber-500" />
                        <span>Sixes</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{seasonStats.total_sixes}</p>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <Crosshair className="size-3.5 text-green-500" />
                        <span>Fours</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{seasonStats.total_fours}</p>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <Target className="size-3.5 text-red-500" />
                        <span>Wickets Taken</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{seasonStats.total_wickets_taken}</p>
                    </div>
                    {seasonStats.average_run_rate != null && (
                      <div className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                          <Gauge className="size-3.5 text-sky-500" />
                          <span>Avg Run Rate</span>
                        </div>
                        <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{Number(seasonStats.average_run_rate).toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Container>
    </Section>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Teams", href: "/teams" },
          { name: team.name, href: `/teams/${team.slug}` },
          { name: "Stats" },
        ])),
      }}
    />
    </>
  )
}
