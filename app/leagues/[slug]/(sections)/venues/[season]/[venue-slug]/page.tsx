import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Image from "next/image"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { MapPin, Users, BarChart3, Trophy, Swords } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { BackButton } from "@/components/ui/back-button"
// Badge not used — records show value inline
import { cn } from "@/lib/utils"
import {
  getVenueBySlug,
  getVenueStats,
  getVenueRecords,
  getVenueMatches,
} from "@/lib/supabase/league-queries"
import type { VenueMatchRow, InningsRow } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SectionHeader, formatDate } from "../../../../_lib/helpers"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

/* ─── helpers ─── */

function StatCard({ label, value, sub }: { label: string; value: string | number | null; sub?: string }) {
  if (value === null || value === undefined) return null
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-caption text-text-muted">{label}</p>
      <p className="mt-1 text-h3 font-bold tabular-nums text-text-primary">{value}</p>
      {sub && <p className="mt-0.5 text-caption text-text-muted">{sub}</p>}
    </div>
  )
}

function formatPct(v: number | null): string | null {
  if (v === null || v === undefined) return null
  return `${(Number(v) * 100).toFixed(1)}%`
}

function formatAvg(v: number | null): string | null {
  if (v === null || v === undefined) return null
  return Number(v).toFixed(1)
}

const RECORD_TYPE_LABELS: Record<string, string> = {
  highest_individual_score: "Highest Individual Score",
  best_bowling_figures: "Best Bowling Figures",
  highest_team_total: "Highest Team Total",
  lowest_team_total: "Lowest Team Total",
}

function formatScore(runs: number, wickets: number, overs: string | null): string {
  const score = `${runs}/${wickets}`
  return overs ? `${score} (${overs})` : score
}

function formatMatchResult(match: VenueMatchRow): string {
  if (!match.winner) {
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "no_result") return "No result"
    if (match.result_type === "abandoned") return "Match abandoned"
    return ""
  }
  if (match.win_by_runs && match.win_by_runs > 0) {
    return `${match.winner.short_name} won by ${match.win_by_runs} runs`
  }
  if (match.win_by_wickets && match.win_by_wickets > 0) {
    return `${match.winner.short_name} won by ${match.win_by_wickets} wickets`
  }
  return `${match.winner.short_name} won`
}

/* ─── metadata ─── */

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string; "venue-slug": string }> }): Promise<Metadata> {
  const { slug, season, "venue-slug": venueSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "Venue not found | CricCity" }

  const venue = await getVenueBySlug(venueSlug)
  const venueName = venue?.name ?? "Venue"
  const title = `${venueName} — ${ctx.league.name} ${ctx.currentSeason?.label ?? season} | ${SITE_NAME}`
  const description = `${venueName} venue stats, records and match results for ${ctx.league.name} ${ctx.currentSeason?.label ?? season} on ${SITE_NAME}.`
  const url = `${SITE_URL}${ctx.basePath}/venues/${season}/${venueSlug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

/* ─── page ─── */

export default async function VenueDetailPage({ params }: { params: Promise<{ slug: string; season: string; "venue-slug": string }> }) {
  const { slug, season, "venue-slug": venueSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const venue = await getVenueBySlug(venueSlug)

  if (!venue) {
    return (
      <>
        <Section>
          <Container>
            <BackButton label="Back to Venues" fallbackHref={`${ctx.basePath}/venues/${season}`} className="mb-4" />
            <EmptyState
              className="mt-4"
              icon={<MapPin />}
              title="Venue not found"
              description="The venue you're looking for doesn't exist or has been removed."
            />
          </Container>
        </Section>
      </>
    )
  }

  const [stats, records, matches] = await Promise.all([
    getVenueStats(venue.id),
    getVenueRecords(venue.id),
    ctx.seasonId ? getVenueMatches(ctx.seasonId, venue.id, 10) : Promise.resolve([]),
  ])

  const locationParts = [venue.city, venue.country].filter(Boolean)
  const location = locationParts.join(", ")

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{venue.name} — {ctx.league.name} {ctx.currentSeason?.label ?? ""} Cricket Ground</h1>
      <Section>
        <Container>
          <BackButton label="Back to Venues" fallbackHref={`${ctx.basePath}/venues/${season}`} className="mb-4" />

          {/* ── Venue Header ── */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {venue.image_url && (
              <div className="relative aspect-[3/1] w-full">
                <Image
                  src={venue.image_url}
                  alt={venue.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 800px"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
            )}
            <div className={cn("p-5 sm:p-6", venue.image_url && "-mt-16 relative z-10")}>
              <h2 className={cn(
                "text-h2 font-bold tracking-tight sm:text-h1",
                venue.image_url ? "text-white" : "text-text-primary"
              )}>
                {venue.name}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {location && (
                  <span className={cn(
                    "flex items-center gap-1.5 text-body-sm",
                    venue.image_url ? "text-white/80" : "text-text-muted"
                  )}>
                    <MapPin className="size-3.5" />
                    {location}
                  </span>
                )}
                {venue.capacity && (
                  <span className={cn(
                    "flex items-center gap-1.5 text-body-sm",
                    venue.image_url ? "text-white/80" : "text-text-muted"
                  )}>
                    <Users className="size-3.5" />
                    Capacity: {Number(venue.capacity).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Venue Statistics ── */}
          {stats && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="size-5 text-text-muted" />
                <h2 className="text-h3 font-bold tracking-tight text-text-primary">Venue Statistics</h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                <StatCard label="Matches Played" value={stats.matches_played} />
                <StatCard label="Avg 1st Innings Score" value={formatAvg(stats.avg_first_innings_score)} />
                <StatCard label="Avg 2nd Innings Score" value={formatAvg(stats.avg_second_innings_score)} />
                <StatCard label="Bat First Win %" value={formatPct(stats.bat_first_win_pct)} />
                <StatCard label="Chase Win %" value={formatPct(stats.chase_win_pct)} />
                <StatCard label="Highest Total" value={stats.highest_total} />
                <StatCard label="Lowest Total" value={stats.lowest_total} />
                <StatCard label="Toss Win %" value={formatPct(stats.toss_win_pct)} />
              </div>
            </div>
          )}

          {/* ── Venue Records ── */}
          {records.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="size-5 text-text-muted" />
                <h2 className="text-h3 font-bold tracking-tight text-text-primary">Venue Records</h2>
              </div>
              <div className="overflow-hidden rounded-xl border border-border bg-surface">
                <div className="divide-y divide-border">
                  {records.map((rec) => (
                    <div key={rec.id} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p className="text-body-sm font-medium text-text-primary">
                          {RECORD_TYPE_LABELS[rec.record_type] ?? rec.record_type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                        </p>
                        <p className="mt-0.5 truncate text-caption text-text-muted">
                          {rec.player?.full_name}
                          {rec.player && rec.team ? ` (${rec.team.short_name})` : ""}
                          {!rec.player && rec.team ? rec.team.name : ""}
                          {rec.achieved_on ? ` — ${formatDate(rec.achieved_on)}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-background-secondary px-2.5 py-1 text-body-sm font-semibold tabular-nums text-text-primary">
                        {rec.value_display ?? rec.value_numeric}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Matches at this Venue ── */}
          {matches.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Swords className="size-5 text-text-muted" />
                <h2 className="text-h3 font-bold tracking-tight text-text-primary">
                  Matches at this Venue
                </h2>
                <span className="text-body-sm text-text-muted">({matches.length})</span>
              </div>
              <div className="space-y-3">
                {matches.map((match) => {
                  const inn = match.innings ?? []
                  const teamAInnings = inn
                    .filter((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
                    .sort((a, b) => a.innings_number - b.innings_number)
                  const teamBInnings = inn
                    .filter((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)
                    .sort((a, b) => a.innings_number - b.innings_number)

                  const result = formatMatchResult(match)
                  const isCompleted = match.status === "completed"

                  return (
                    <div key={match.id} className="rounded-xl border border-border bg-surface p-4">
                      {/* match meta */}
                      <div className="mb-3 flex flex-wrap items-center gap-2 text-caption text-text-muted">
                        {match.match_number && <span>Match {match.match_number}</span>}
                        {match.stage && (
                          <>
                            <span className="text-border">·</span>
                            <span className="capitalize">{match.stage.replace(/_/g, " ")}</span>
                          </>
                        )}
                        <span className="text-border">·</span>
                        <span>{formatDate(match.match_date)}</span>
                      </div>

                      {/* teams + scores */}
                      <div className="space-y-2">
                        {/* Team A */}
                        <div className={cn(
                          "flex items-center justify-between gap-3",
                          isCompleted && match.winner?.id === match.team_a.id && "font-semibold"
                        )}>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <TeamLogo
                              name={match.team_a.name}
                              shortName={match.team_a.short_name}
                              logoUrl={match.team_a.logo_url}
                              containerClassName="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary size-7"
                              fallbackClassName="flex shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary font-semibold text-text-muted size-7 text-[9px]"
                              imgClassName="size-full object-contain p-0.5"
                              imgWidth={28}
                              imgHeight={28}
                            />
                            <span className="truncate text-body-sm text-text-primary">
                              {match.team_a.short_name}
                            </span>
                          </div>
                          <span className="shrink-0 tabular-nums text-body-sm text-text-primary">
                            {teamAInnings.map((i) => formatScore(i.total_runs, i.total_wickets, i.total_overs_display)).join(" & ") || (isCompleted ? "—" : "")}
                          </span>
                        </div>

                        {/* Team B */}
                        <div className={cn(
                          "flex items-center justify-between gap-3",
                          isCompleted && match.winner?.id === match.team_b.id && "font-semibold"
                        )}>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <TeamLogo
                              name={match.team_b.name}
                              shortName={match.team_b.short_name}
                              logoUrl={match.team_b.logo_url}
                              containerClassName="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary size-7"
                              fallbackClassName="flex shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary font-semibold text-text-muted size-7 text-[9px]"
                              imgClassName="size-full object-contain p-0.5"
                              imgWidth={28}
                              imgHeight={28}
                            />
                            <span className="truncate text-body-sm text-text-primary">
                              {match.team_b.short_name}
                            </span>
                          </div>
                          <span className="shrink-0 tabular-nums text-body-sm text-text-primary">
                            {teamBInnings.map((i) => formatScore(i.total_runs, i.total_wickets, i.total_overs_display)).join(" & ") || (isCompleted ? "—" : "")}
                          </span>
                        </div>
                      </div>

                      {/* result */}
                      {result && (
                        <p className="mt-2 text-caption font-medium text-text-muted">{result}</p>
                      )}
                      {match.player_of_match && (
                        <p className="mt-0.5 text-caption text-text-muted">
                          Player of the Match: {match.player_of_match.full_name}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Empty state when no data at all */}
          {!stats && records.length === 0 && matches.length === 0 && (
            <EmptyState
              className="mt-6"
              icon={<MapPin />}
              title="No data available yet"
              description={`Statistics and match data for ${venue.name} will appear here once available.`}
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
            { name: "Venues", href: `${ctx.basePath}/venues/${season}` },
            { name: venue.name },
          ])),
        }}
      />
    </>
  )
}
