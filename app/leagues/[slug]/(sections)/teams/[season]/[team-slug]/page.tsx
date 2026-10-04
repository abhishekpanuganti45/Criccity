import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Users } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { BackButton } from "@/components/ui/back-button"
import { Badge } from "@/components/ui/badge"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { getLeagueContext } from "../../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SectionHeader, formatDate } from "../../../../_lib/helpers"
import { cn } from "@/lib/utils"
import {
  getTeamBySlug,
  getTeamStanding,
  getTeamSeasonStatistics,
  getTeamBatters,
  getTeamBowlers,
  getTeamMatches,
} from "@/lib/supabase/league-queries"
import type { InningsRow } from "@/lib/supabase/league-queries"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

type Params = Promise<{ slug: string; season: string; "team-slug": string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, season, "team-slug": teamSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "Team not found | CricCity" }
  const team = await getTeamBySlug(teamSlug)
  const teamName = team?.name ?? "Team"
  const title = `${teamName} — ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `${teamName} season stats, top performers, and match results in ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/teams/${season}/${teamSlug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamDetailPage({ params }: { params: Params }) {
  const { slug, season, "team-slug": teamSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return notFound()

  const team = await getTeamBySlug(teamSlug)
  if (!team) return notFound()

  const seasonId = ctx.seasonId
  if (!seasonId) {
    return (
      <>
        <Section>
          <Container>
            <BackButton label="Back to Teams" fallbackHref={`${ctx.basePath}/teams/${season}`} className="mb-4" />
            <SectionHeader overline={ctx.league.name} title={team.name} />
            <EmptyState
              className="mt-4"
              icon={<Users />}
              title="Season data not available"
              description="No season data found for this team."
            />
          </Container>
        </Section>
      </>
    )
  }

  const [standing, stats, batters, bowlers, matches] = await Promise.all([
    getTeamStanding(seasonId, team.id),
    getTeamSeasonStatistics(seasonId, team.id),
    getTeamBatters(seasonId, team.id, 5),
    getTeamBowlers(seasonId, team.id, 5),
    getTeamMatches(seasonId, team.id, 5),
  ])

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{team.name} — {ctx.league.name} {ctx.currentSeason?.label ?? ""} Squad & Stats</h1>
      <Section>
        <Container>
          <BackButton label="Back to Teams" fallbackHref={`${ctx.basePath}/teams/${season}`} className="mb-4" />

          {/* ── Team Header ── */}
          <div className="flex items-center gap-4">
            <TeamLogo
              name={team.name}
              shortName={team.short_name}
              logoUrl={team.logo_url}
              containerClassName="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-background-secondary"
              fallbackClassName="flex size-16 shrink-0 items-center justify-center rounded-xl bg-background-secondary text-body-lg font-bold text-text-muted"
              imgWidth={64}
              imgHeight={64}
            />
            <div className="min-w-0">
              <h2 className="text-h2 font-bold tracking-tight text-text-primary">{team.name}</h2>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="primary">{team.short_name}</Badge>
                {team.home_venue_name && (
                  <span className="text-body-sm text-text-muted">{team.home_venue_name}</span>
                )}
              </div>
            </div>
          </div>

          {/* ── Season Standing ── */}
          {standing && (
            <div className="mt-8">
              <SectionHeader title="Season Standing" />
              <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      {["Pos", "P", "W", "L", "T", "NR", "Pts", "BP", "NRR"].map((h) => (
                        <th key={h} className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {[
                        standing.position ?? "-",
                        standing.played,
                        standing.won,
                        standing.lost,
                        standing.tied,
                        standing.no_result,
                        standing.points,
                        standing.bonus_points,
                        standing.net_run_rate != null ? Number(standing.net_run_rate).toFixed(3) : "-",
                      ].map((val, i) => (
                        <td key={i} className="px-4 py-3 font-bold tabular-nums text-text-primary">
                          {val}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Season Stats ── */}
          {stats && (
            <div className="mt-8">
              <SectionHeader title="Season Stats" />
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: "Highest Total", value: stats.highest_total ?? "-" },
                  { label: "Lowest Total", value: stats.lowest_total ?? "-" },
                  { label: "Total Sixes", value: stats.total_sixes ?? "-" },
                  { label: "Total Fours", value: stats.total_fours ?? "-" },
                  { label: "Avg Run Rate", value: stats.average_run_rate != null ? Number(stats.average_run_rate).toFixed(2) : "-" },
                  { label: "Avg Economy", value: stats.average_economy != null ? Number(stats.average_economy).toFixed(2) : "-" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-border bg-surface px-4 py-3 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">{s.label}</p>
                    <p className="mt-1 text-h3 font-bold tabular-nums text-text-primary">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Top Batters ── */}
          {batters.length > 0 && (
            <div className="mt-8">
              <SectionHeader title="Top Batters" />
              <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      {["Player", "Mat", "Runs", "Avg", "SR", "4s", "6s"].map((h) => (
                        <th key={h} className={cn(
                          "px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-text-muted",
                          h !== "Player" && "text-right"
                        )}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {batters.map((b) => (
                      <tr key={b.player.id} className="border-b border-border/30 last:border-b-0">
                        <td className="px-4 py-3 font-bold text-text-primary">{b.player.full_name}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{b.matches}</td>
                        <td className="px-4 py-3 text-right font-bold tabular-nums text-text-primary">{b.runs}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-muted">
                          {b.average != null ? Number(b.average).toFixed(2) : "-"}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-muted">
                          {b.strike_rate != null ? Number(b.strike_rate).toFixed(1) : "-"}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-muted">{b.fours}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-muted">{b.sixes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Top Bowlers ── */}
          {bowlers.length > 0 && (
            <div className="mt-8">
              <SectionHeader title="Top Bowlers" />
              <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      {["Player", "Mat", "Wkts", "Avg", "Econ"].map((h) => (
                        <th key={h} className={cn(
                          "px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-text-muted",
                          h !== "Player" && "text-right"
                        )}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bowlers.map((b) => (
                      <tr key={b.player.id} className="border-b border-border/30 last:border-b-0">
                        <td className="px-4 py-3 font-bold text-text-primary">{b.player.full_name}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{b.matches}</td>
                        <td className="px-4 py-3 text-right font-bold tabular-nums text-text-primary">{b.wickets}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-muted">
                          {b.average != null ? Number(b.average).toFixed(2) : "-"}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-muted">
                          {b.economy != null ? Number(b.economy).toFixed(2) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Recent Matches ── */}
          {matches.length > 0 && (
            <div className="mt-8">
              <SectionHeader title="Recent Matches" />
              <div className="mt-4 grid gap-3">
                {matches.map((m) => {
                  const isTeamA = m.team_a.id === team.id
                  const opponent = isTeamA ? m.team_b : m.team_a
                  const didWin = m.winner?.id === team.id
                  const mainInnings = m.innings.filter((inn: InningsRow) => !inn.is_super_over)

                  const teamInnings = mainInnings.find((inn: InningsRow) => inn.batting_team_id === team.id)
                  const oppInnings = mainInnings.find((inn: InningsRow) => inn.batting_team_id === opponent.id)

                  const formatScore = (inn: InningsRow | undefined) => {
                    if (!inn) return "-"
                    const w = inn.total_wickets === 10 ? "" : `/${inn.total_wickets}`
                    const overs = inn.total_overs_display ? ` (${inn.total_overs_display})` : ""
                    return `${inn.total_runs}${w}${overs}`
                  }

                  let resultText = ""
                  if (m.result_type === "tie") resultText = "Match tied"
                  else if (m.result_type === "no_result") resultText = "No result"
                  else if (m.result_type === "abandoned") resultText = "Abandoned"
                  else if (m.winner) {
                    if (m.win_by_runs && m.win_by_runs > 0)
                      resultText = `${m.winner.short_name} won by ${m.win_by_runs} runs`
                    else if (m.win_by_wickets && m.win_by_wickets > 0)
                      resultText = `${m.winner.short_name} won by ${m.win_by_wickets} wickets`
                    else
                      resultText = `${m.winner.short_name} won`
                  }

                  return (
                    <div key={m.id} className="rounded-xl border border-border bg-surface p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-body-sm text-text-muted">
                          {m.stage && <span>{m.stage}</span>}
                          {m.match_number && <span>Match {m.match_number}</span>}
                        </div>
                        <span className="text-body-sm text-text-muted">{formatDate(m.match_date)}</span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-4">
                        {/* Team score */}
                        <div className="flex items-center gap-2">
                          <TeamLogo
                            name={team.name}
                            shortName={team.short_name}
                            logoUrl={team.logo_url}
                            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background-secondary"
                            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full bg-background-secondary text-caption font-bold text-text-muted"
                            imgWidth={32}
                            imgHeight={32}
                          />
                          <span className="font-bold text-text-primary">{team.short_name}</span>
                          <span className="font-bold tabular-nums text-text-primary">{formatScore(teamInnings)}</span>
                        </div>
                        {/* Opponent score */}
                        <div className="flex items-center gap-2">
                          <span className="font-bold tabular-nums text-text-primary">{formatScore(oppInnings)}</span>
                          <span className="font-bold text-text-primary">{opponent.short_name}</span>
                          <TeamLogo
                            name={opponent.name}
                            shortName={opponent.short_name}
                            logoUrl={opponent.logo_url}
                            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background-secondary"
                            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full bg-background-secondary text-caption font-bold text-text-muted"
                            imgWidth={32}
                            imgHeight={32}
                          />
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className={cn(
                          "text-body-sm font-medium",
                          didWin ? "text-success-text" : m.result_type === "no_result" || m.result_type === "tie" ? "text-text-muted" : "text-danger-text"
                        )}>
                          {resultText}
                        </span>
                        {m.venue && (
                          <span className="text-caption text-text-muted truncate">
                            {m.venue.name}{m.venue.city ? `, ${m.venue.city}` : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Show empty state if no data at all */}
          {!standing && !stats && batters.length === 0 && bowlers.length === 0 && matches.length === 0 && (
            <EmptyState
              className="mt-8"
              icon={<Users />}
              title="No data available yet"
              description="This team's season data will appear here once matches have been played."
            />
          )}
        </Container>
      </Section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Leagues", href: "/leagues" },
            { name: ctx.league.name, href: ctx.basePath },
            { name: ctx.currentSeason?.label ?? season },
            { name: "Teams", href: `${ctx.basePath}/teams/${season}` },
            { name: team.name },
          ])),
        }}
      />
    </>
  )
}
