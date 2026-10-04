import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"

import { notFound } from "next/navigation"
import { CalendarDays, MapPin } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import { breadcrumbJsonLd } from "@/lib/seo"
import {
  getTeamBySlug,
  getTeamRecentMatches,
  getTeamRecentMatchInnings,
} from "@/lib/supabase/team-queries"

function formatMatchTime(time: string): string {
  const [h, m] = time.split(":").map(Number)
  const suffix = h >= 12 ? "PM" : "AM"
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`
}

function formatMatchResult(match: {
  winner: { id: string; short_name: string } | null
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
}): string {
  if (!match.winner) {
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "no_result") return "No result"
    if (match.result_type === "abandoned") return "Abandoned due to rain"
    return ""
  }
  if (match.win_by_runs && match.win_by_runs > 0) {
    return `${match.winner.short_name} won by ${match.win_by_runs} run${match.win_by_runs !== 1 ? "s" : ""}`
  }
  if (match.win_by_wickets && match.win_by_wickets > 0) {
    return `${match.winner.short_name} won by ${match.win_by_wickets} wicket${match.win_by_wickets !== 1 ? "s" : ""}`
  }
  return `${match.winner.short_name} won`
}

function formatScore(runs: number, wickets: number, overs: string | null): string {
  const score = `${runs}/${wickets}`
  if (overs) return `${score} (${overs})`
  return score
}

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
  const title = `${team.name} Match Results — Recent Matches | CricCity`
  const description = `Complete match results, scorecards, and win/loss history for ${team.name}. Browse all ${team.short_name} matches across seasons on CricCity.`
  const url = `${SITE_URL}/teams/${slug}/matches`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamMatchesPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const matches = await getTeamRecentMatches(team.id, 50)
  const innings = await getTeamRecentMatchInnings(matches.map((m) => m.id))

  const inningsByMatch = new Map<string, typeof innings>()
  for (const inn of innings) {
    const arr = inningsByMatch.get(inn.match_id) ?? []
    arr.push(inn)
    inningsByMatch.set(inn.match_id, arr)
  }

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{team.name} Recent Match Results & Scores</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">Recent Matches</h2>

        {matches.length === 0 ? (
          <EmptyState
            className="mt-8 py-16"
            icon={<CalendarDays />}
            title="No matches found"
            description="Check back after matches are played for results and scores."
          />
        ) : (
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {matches.map((match) => {
              const matchInnings = (inningsByMatch.get(match.id) ?? []).sort(
                (a, b) => a.innings_number - b.innings_number
              )
              const teamAInnings = matchInnings.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
              const teamBInnings = matchInnings.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)
              const result = formatMatchResult(match)
              const isWinnerA = match.winner?.id === match.team_a.id
              const isWinnerB = match.winner?.id === match.team_b.id

              return (
                <div
                  key={match.id}
                  className={cn(
                    "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
                    "hover:shadow-md hover:-translate-y-px hover:border-border-hover active:translate-y-0 active:shadow-none"
                  )}
                >
                  {/* Row 1: Match number + time */}
                  <div className="flex items-center justify-between">
                    <span className="text-caption font-semibold text-text-secondary">
                      {match.match_number ?? (match.stage !== 'league' ? match.stage : null) ?? match.format}
                    </span>
                    {match.match_time && (
                      <span className="text-caption font-medium text-text-muted">
                        {formatMatchTime(match.match_time)}
                      </span>
                    )}
                  </div>

                  {/* Teams with scores */}
                  <div className="mt-3 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <TeamLogo
                        name={match.team_a.name}
                        shortName={match.team_a.short_name}
                        logoUrl={match.team_a.logo_url}
                        containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10"
                        fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
                      />
                      <p className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary sm:text-body">
                        {match.team_a.short_name}
                      </p>
                      {teamAInnings && (
                        <p className={cn("shrink-0 text-body-sm tabular-nums sm:text-body", isWinnerA ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
                          {formatScore(teamAInnings.total_runs, teamAInnings.total_wickets, teamAInnings.total_overs_display)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <TeamLogo
                        name={match.team_b.name}
                        shortName={match.team_b.short_name}
                        logoUrl={match.team_b.logo_url}
                        containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10"
                        fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
                      />
                      <p className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary sm:text-body">
                        {match.team_b.short_name}
                      </p>
                      {teamBInnings && (
                        <p className={cn("shrink-0 text-body-sm tabular-nums sm:text-body", isWinnerB ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
                          {formatScore(teamBInnings.total_runs, teamBInnings.total_wickets, teamBInnings.total_overs_display)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Result + Venue */}
                  <div className="mt-3 border-t border-border-subtle pt-3">
                    {result && (
                      <p className="text-body-sm font-semibold text-text-primary">{result}</p>
                    )}
                    {match.venue && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-body-sm text-text-secondary">
                        <MapPin className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                        <span className="truncate">{match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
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
          { name: "Matches" },
        ])),
      }}
    />
    </>
  )
}
