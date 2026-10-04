import type { Metadata } from "next"

import { notFound } from "next/navigation"
import { CalendarDays } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import {
  getVenueBySlug,
  getVenueUpcomingMatches,
  getVenueRecentMatches,
  getVenueAllMatches,
  getVenueMatchInnings,
  getVenueMatchFormats,
  getVenueSeasons,
  getVenueLeagues,
  type VenueMatchRow,
} from "@/lib/supabase/venue-queries"
import { AllMatchesSection } from "./all-matches"

function formatMatchTime(time: string): string {
  const [h, m] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function formatResult(match: {
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  winner: { short_name: string } | null
}) {
  if (!match.winner) {
    if (match.result_type === "no_result") return "No Result"
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "abandoned") return "Abandoned due to rain"
    return match.result_type ?? ""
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

type InningsRow = {
  match_id: string
  innings_number: number
  batting_team_id: string
  total_runs: number
  total_wickets: number
  total_overs_display: string | null
  is_super_over?: boolean
}

function FixtureCard({ match }: { match: VenueMatchRow }) {
  return (
    <div className={cn(
      "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
      "hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none"
    )}>
      <div className="flex items-center justify-between">
        <span className="text-caption font-semibold text-text-secondary">
          {match.match_number ?? (match.stage !== 'league' ? match.stage : null) ?? match.format ?? ""}
        </span>
        {match.match_time && (
          <span className="text-caption font-medium text-text-muted">
            {formatMatchTime(match.match_time)}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <TeamLogo
            name={match.team_a.name}
            shortName={match.team_a.short_name}
            logoUrl={match.team_a.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
          />
          <p className="truncate text-body font-medium text-text-primary">
            {match.team_a.name}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <TeamLogo
            name={match.team_b.name}
            shortName={match.team_b.short_name}
            logoUrl={match.team_b.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
          />
          <p className="truncate text-body font-medium text-text-primary">
            {match.team_b.name}
          </p>
        </div>
      </div>
    </div>
  )
}

function MatchCard({
  match,
  innings,
}: {
  match: VenueMatchRow
  innings: InningsRow[]
}) {
  const teamAInnings = innings.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
  const teamBInnings = innings.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)
  const result = formatResult(match)
  const isWinnerA = match.winner?.id === match.team_a.id
  const isWinnerB = match.winner?.id === match.team_b.id

  return (
    <div className={cn(
      "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
      "hover:shadow-md hover:-translate-y-px hover:border-border-hover active:translate-y-0 active:shadow-none"
    )}>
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

      {result && (
        <div className="mt-3 border-t border-border-subtle pt-3">
          <p className="text-body-sm font-semibold text-text-primary">{result}</p>
        </div>
      )}
    </div>
  )
}

export const revalidate = 1728000

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "venue-slug": string }>
}): Promise<Metadata> {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) return { title: "Venue not found | CricCity" }
  const title = `${venue.name} — Matches | CricCity`
  const description = `Upcoming fixtures, recent results, and full match history at ${venue.name} on CricCity.`
  const url = `${SITE_URL}/venues/${venueSlug}/matches`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function VenueMatchesPage({
  params,
  searchParams,
}: {
  params: Promise<{ "venue-slug": string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { "venue-slug": venueSlug } = await params
  const sp = await searchParams
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) notFound()

  const formatFilter = typeof sp.format === "string" ? sp.format : undefined
  const leagueFilter = typeof sp.league === "string" ? sp.league : undefined
  const seasonFilter = typeof sp.season === "string" ? sp.season : undefined
  const pageParam = typeof sp.page === "string" ? parseInt(sp.page, 10) : 1
  const currentPage = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam

  const [upcoming, recent, allResult, formats, leagues, seasons] = await Promise.all([
    getVenueUpcomingMatches(venue.id),
    getVenueRecentMatches(venue.id, 5),
    getVenueAllMatches(venue.id, currentPage, 10, {
      format: formatFilter,
      leagueId: leagueFilter,
      seasonId: seasonFilter,
    }),
    getVenueMatchFormats(venue.id),
    getVenueLeagues(venue.id),
    getVenueSeasons(venue.id),
  ])

  const completedIds = [
    ...recent.map((m) => m.id),
    ...allResult.data.filter((m) => m.status === "completed").map((m) => m.id),
  ]
  const uniqueIds = [...new Set(completedIds)]
  const innings = await getVenueMatchInnings(uniqueIds)

  const inningsByMatch = new Map<string, InningsRow[]>()
  for (const inn of innings) {
    const list = inningsByMatch.get(inn.match_id) ?? []
    list.push(inn)
    inningsByMatch.set(inn.match_id, list)
  }

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{venue.name} — Upcoming Fixtures & Recent Matches</h1>
      {/* Upcoming Fixtures */}
      <Section className="py-6 md:py-10">
        <Container>
          <h2 className="text-h4 font-bold tracking-tight text-text-primary">
            Upcoming Fixtures
          </h2>

          {upcoming.length === 0 ? (
            <EmptyState
              className="mt-4 py-8"
              icon={<CalendarDays />}
              title="No fixtures available"
              description="This venue has no upcoming fixtures scheduled yet."
            />
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {upcoming.map((match) => (
                <FixtureCard key={match.id} match={match} />
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* Recent Matches */}
      <Section className="py-6 md:py-10">
        <Container>
          <h2 className="text-h4 font-bold tracking-tight text-text-primary">
            Recent Matches
          </h2>

          {recent.length === 0 ? (
            <EmptyState
              className="mt-4 py-8"
              icon={<CalendarDays />}
              title="No matches found"
              description="This venue has no recent match results yet."
            />
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {recent.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  innings={inningsByMatch.get(match.id) ?? []}
                />
              ))}
            </div>
          )}

          <div className="mt-4">
            <a
              href="#all-matches"
              className="text-body-sm font-semibold text-brand transition-colors hover:text-brand/80"
            >
              View All Matches ↓
            </a>
          </div>
        </Container>
      </Section>

      {/* All Matches */}
      <Section className="py-6 md:py-10" id="all-matches">
        <Container>
          <h2 className="text-h4 font-bold tracking-tight text-text-primary">
            All Matches
          </h2>

          <AllMatchesSection
            venueSlug={venueSlug}
            matches={allResult.data}
            inningsMap={Object.fromEntries(inningsByMatch)}
            total={allResult.total}
            page={allResult.page}
            totalPages={allResult.totalPages}
            formats={formats}
            leagues={leagues.map((l) => ({ id: l.id, name: l.name }))}
            seasons={seasons}
            activeFormat={formatFilter ?? ""}
            activeLeague={leagueFilter ?? ""}
            activeSeason={seasonFilter ?? ""}
          />
        </Container>
      </Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Venues", href: "/venues" },
            { name: venue.name, href: `/venues/${venueSlug}` },
            { name: "Matches" },
          ])),
        }}
      />
    </>
  )
}
