import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"

import { notFound } from "next/navigation"
import { ArrowRight, Shield, CircleDot, TrendingUp, TrendingDown, BarChart3, Swords, Target } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { cn, focusRing } from "@/lib/utils"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import {
  getAllVenues,
  getVenueBySlug,
  getVenueMatches,
  getVenueMatchInnings,
  getVenueLeagues,
  getVenueStats,
  getVenueHomeTeams,
  getVenuesByCountry,
} from "@/lib/supabase/venue-queries"

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd className="text-right text-body-sm font-medium text-text-primary">{value}</dd>
    </div>
  )
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-7 w-1.5 rounded-full bg-grad-pitch" aria-hidden="true" />
      <h2 className="font-display text-h3 font-extrabold tracking-tight text-text-primary sm:text-h2">{title}</h2>
    </div>
  )
}

function formatResult(match: {
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  winner: { short_name: string } | null
}) {
  if (!match.winner) {
    if (match.result_type === "no_result") return "No Result"
    if (match.result_type === "tie") return "Tied"
    return match.result_type ?? "—"
  }
  if (match.win_by_runs && match.win_by_runs > 0) {
    return `${match.winner.short_name} won by ${match.win_by_runs} runs`
  }
  if (match.win_by_wickets && match.win_by_wickets > 0) {
    return `${match.winner.short_name} won by ${match.win_by_wickets} wkts`
  }
  return `${match.winner.short_name} won`
}

export const revalidate = 2592000

export async function generateStaticParams() {
  try {
    const venues = await getAllVenues()
    return venues.map((v) => ({ "venue-slug": v.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "venue-slug": string }>
}): Promise<Metadata> {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) return { title: "Venue not found | CricCity" }
  const locParts = [venue.city, venue.region].filter(Boolean).join(", ")
  const loc = locParts && venue.country ? `${locParts} • ${venue.country}` : locParts || venue.country || ""
  return {
    title: `${venue.name}${loc ? `, ${loc}` : ""} — Venue Profile | CricCity`,
    description: `${venue.name} cricket ground profile — match history, pitch conditions, batting and bowling stats, venue records, and capacity details on CricCity.`,
    openGraph: {
      title: `${venue.name} | CricCity`,
      description: `${venue.name} — cricket venue matches, stats and records.`,
      url: `${SITE_URL}/venues/${venueSlug}`,
      siteName: SITE_NAME,
      type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
    },
    twitter: { card: "summary_large_image", site: TWITTER_HANDLE },
    alternates: { canonical: `${SITE_URL}/venues/${venueSlug}` },
  }
}

export default async function VenueOverviewPage({
  params,
}: {
  params: Promise<{ "venue-slug": string }>
}) {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) notFound()

  const [recentMatches, leagues, stats, homeTeams, countryVenues] = await Promise.all([
    getVenueMatches(venue.id, 5),
    getVenueLeagues(venue.id),
    getVenueStats(venue.id),
    getVenueHomeTeams(venue.id),
    venue.country ? getVenuesByCountry(venue.country, venue.id) : Promise.resolve([]),
  ])

  const completedMatches = recentMatches.filter((m) => m.status === "completed")
  const matchIds = completedMatches.map((m) => m.id)
  const innings = await getVenueMatchInnings(matchIds)

  const inningsByMatch = new Map<string, typeof innings>()
  for (const inn of innings) {
    const list = inningsByMatch.get(inn.match_id) ?? []
    list.push(inn)
    inningsByMatch.set(inn.match_id, list)
  }

  const locationParts = [venue.city, venue.region].filter(Boolean).join(", ")
  const location = locationParts && venue.country ? `${locationParts} • ${venue.country}` : locationParts || venue.country || ""

  return (
    <>
      <h1 className="sr-only">{venue.name} — Cricket Ground Details, Stats & Matches</h1>
      <p className="sr-only">
        {`${venue.name} is a cricket ground${venue.city ? ` located in ${venue.city}` : ""}${venue.country ? `, ${venue.country}` : ""}.`}
        {venue.capacity && ` The stadium has a seating capacity of ${Number(venue.capacity).toLocaleString("en-IN")}.`}
        {venue.opened && ` It was opened in ${venue.opened}.`}
        {venue.pitch_type && ` The pitch is known to be ${venue.pitch_type.toLowerCase()}.`}
        {venue.floodlights && ` The venue ${venue.floodlights === "Yes" ? "has floodlight facilities for day-night matches" : "does not have floodlights"}.`}
        {stats.completedMatches > 0 && ` A total of ${stats.totalMatches} match${stats.totalMatches !== 1 ? "es" : ""} have been played at this venue.`}
        {stats.avgFirstInningsScore && ` The average first innings score here is ${stats.avgFirstInningsScore}.`}
        {(stats.battingFirstWins > 0 || stats.battingSecondWins > 0) && ` Teams batting first have won ${stats.battingFirstWins} match${stats.battingFirstWins !== 1 ? "es" : ""} while teams chasing have won ${stats.battingSecondWins}.`}
        {homeTeams.length > 0 && ` ${venue.name} serves as the home ground for ${homeTeams.map((t) => t.name).join(", ")}.`}
        {leagues.length > 0 && ` The venue has hosted matches in ${leagues.map((l) => l.name).join(", ")}.`}
      </p>
      {/* ═══════ STADIUM IMAGE ═══════ */}
      {venue.image_url && (
        <Section className="py-4 md:py-6">
          <Container>
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="relative aspect-[21/9] w-full">
                <Image
                  src={venue.image_url}
                  alt={venue.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                  priority
                />
              </div>
            </div>
            {venue.image_attribution && (
              <p className="mt-2 text-caption text-text-muted">
                {venue.image_license_url ? (
                  <>
                    Photo: {venue.image_author}
                    {" — "}
                    <a href={venue.image_license_url} target="_blank" rel="noopener noreferrer" className="hover:text-text-secondary">{venue.image_license}</a>
                  </>
                ) : (
                  <>Photo: {venue.image_author} — {venue.image_license}</>
                )}
                {venue.image_source_url && (
                  <>
                    {", via "}
                    <a href={venue.image_source_url} target="_blank" rel="noopener noreferrer" className="hover:text-text-secondary">{venue.image_source ?? "Wikimedia Commons"}</a>
                  </>
                )}
              </p>
            )}
          </Container>
        </Section>
      )}

      {/* ═══════ VENUE INFORMATION ═══════ */}
      <Section className="py-6 md:py-10">
        <Container>
          <SectionHeading title="Venue Information" />
          <div className="mt-5 overflow-hidden rounded-xl border border-border bg-surface">
            <dl className="divide-y divide-border-subtle">
              <InfoRow label="Full Name" value={venue.name} />
              {venue.also_known_as.length > 0 && (
                <InfoRow label="Also Known As" value={venue.also_known_as.join(", ")} />
              )}
              {venue.former_name.length > 0 && (
                <InfoRow label="Former Name" value={venue.former_name.join(", ")} />
              )}
              {location && <InfoRow label="Location" value={location} />}
              {venue.city && <InfoRow label="City" value={venue.city} />}
              {venue.country && <InfoRow label="Country" value={venue.country} />}
              {venue.opened && <InfoRow label="Opened" value={venue.opened} />}
              {venue.capacity && (
                <InfoRow label="Capacity" value={Number(venue.capacity).toLocaleString("en-IN")} />
              )}
              {venue.governing_body && <InfoRow label="Governing Body" value={venue.governing_body} />}
              {venue.timezone && <InfoRow label="Timezone" value={venue.timezone} />}
              {venue.ends.length > 0 && (
                <InfoRow label="Ends" value={venue.ends.join(", ")} />
              )}
              {venue.floodlights && <InfoRow label="Floodlights" value={venue.floodlights} />}
              {venue.pitch_type && <InfoRow label="Pitch Type" value={venue.pitch_type} />}
              {homeTeams.length > 0 && (
                <InfoRow label="Home Teams" value={
                  <span>
                    {homeTeams.map((team, i) => (
                      <span key={team.id}>
                        <Link href={`/teams/${team.slug}`} className="text-brand transition-colors hover:text-brand/80">{team.short_name}</Link>
                        {i < homeTeams.length - 1 && ", "}
                      </span>
                    ))}
                  </span>
                } />
              )}
              {venue.ground_size && <InfoRow label="Ground Size" value={venue.ground_size} />}
              {venue.formats_hosted.length > 0 && (
                <InfoRow label="Formats Hosted" value={venue.formats_hosted.join(", ")} />
              )}
            </dl>
          </div>
        </Container>
      </Section>

      {/* ═══════ VENUE STATS ═══════ */}
      {stats.completedMatches > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Quick Stats" />
            <div className="mt-5 flex flex-col items-center gap-6">
              {/* Total Matches — full width, centered */}
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                  <CircleDot className="size-3.5 text-blue-500" />
                  <span>Total Matches</span>
                </div>
                <p className="mt-1 text-h1 font-bold text-text-primary">{stats.totalMatches}</p>
              </div>

              {/* 2-column grid */}
              <div className="grid w-full max-w-md grid-cols-2 gap-y-5 gap-x-8">
                {(stats.highestTotal || stats.lowestTotal) && (
                  <>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <TrendingUp className="size-3.5 text-emerald-500" />
                        <span>Highest Total</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">
                        {stats.highestTotal ? `${stats.highestTotal.runs}/${stats.highestTotal.wickets}` : "—"}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <TrendingDown className="size-3.5 text-red-500" />
                        <span>Lowest Total</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">
                        {stats.lowestTotal ? `${stats.lowestTotal.runs}/${stats.lowestTotal.wickets}` : "—"}
                      </p>
                    </div>
                  </>
                )}

                {(stats.avgFirstInningsScore || stats.avgSecondInningsScore) && (
                  <>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <BarChart3 className="size-3.5 text-indigo-500" />
                        <span>Avg 1st Inn</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">
                        {stats.avgFirstInningsScore ?? "—"}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <BarChart3 className="size-3.5 text-sky-500" />
                        <span>Avg 2nd Inn</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">
                        {stats.avgSecondInningsScore ?? "—"}
                      </p>
                    </div>
                  </>
                )}

                {(stats.battingFirstWins > 0 || stats.battingSecondWins > 0) && (
                  <>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <Swords className="size-3.5 text-amber-500" />
                        <span>Bat First Wins</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{stats.battingFirstWins}</p>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                        <Target className="size-3.5 text-green-500" />
                        <span>Chasing Wins</span>
                      </div>
                      <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{stats.battingSecondWins}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ RECENT MATCHES ═══════ */}
      {recentMatches.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <div className="flex items-center justify-between gap-4">
              <SectionHeading title="Recent Matches" />
              <Link
                href={`/venues/${venue.slug}/matches`}
                className="inline-flex items-center gap-1 text-body-sm font-semibold text-brand transition-colors hover:text-brand/80"
              >
                View All <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {recentMatches.map((match) => {
                const matchInnings = inningsByMatch.get(match.id) ?? []
                const isWinnerA = match.winner?.id === match.team_a.id
                const isWinnerB = match.winner?.id === match.team_b.id
                const teamAInn = matchInnings.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
                const teamBInn = matchInnings.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)

                function fmtScore(runs: number, wickets: number, overs: string | null) {
                  const s = `${runs}/${wickets}`
                  return overs ? `${s} (${overs})` : s
                }

                return (
                  <div
                    key={match.id}
                    className={cn(
                      "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
                      "hover:shadow-md hover:-translate-y-px hover:border-border-hover active:translate-y-0 active:shadow-none"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-caption font-semibold text-text-secondary">
                        {match.match_number ?? (match.stage !== 'league' ? match.stage : null) ?? match.format}
                      </span>
                      {match.match_time && (
                        <span className="text-caption font-medium text-text-muted">
                          {(() => { const [h, m] = (match.match_time as string).split(":"); const hr = parseInt(h, 10); return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`; })()}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        {match.team_a.logo_url ? (
                          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={match.team_a.logo_url} alt={`${match.team_a.name} logo`} className="size-full object-contain" />
                          </div>
                        ) : (
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption">{match.team_a.short_name.slice(0, 3)}</div>
                        )}
                        <p className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary sm:text-body">{match.team_a.short_name}</p>
                        {teamAInn && (
                          <p className={cn("shrink-0 text-body-sm tabular-nums sm:text-body", isWinnerA ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
                            {fmtScore(teamAInn.total_runs, teamAInn.total_wickets, teamAInn.total_overs_display)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {match.team_b.logo_url ? (
                          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={match.team_b.logo_url} alt={`${match.team_b.name} logo`} className="size-full object-contain" />
                          </div>
                        ) : (
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption">{match.team_b.short_name.slice(0, 3)}</div>
                        )}
                        <p className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary sm:text-body">{match.team_b.short_name}</p>
                        {teamBInn && (
                          <p className={cn("shrink-0 text-body-sm tabular-nums sm:text-body", isWinnerB ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
                            {fmtScore(teamBInn.total_runs, teamBInn.total_wickets, teamBInn.total_overs_display)}
                          </p>
                        )}
                      </div>
                    </div>

                    {match.status === "completed" && (
                      <div className="mt-3 border-t border-border-subtle pt-3">
                        <p className="text-body-sm font-semibold text-text-primary">{formatResult(match)}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ COMPETITIONS ═══════ */}
      {leagues.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Competitions" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {leagues.map((league) => (
                <Link
                  key={league.id}
                  href={`/leagues/${league.slug}`}
                  className={cn(
                    "flex items-center gap-4 rounded-xl border border-border bg-surface p-4 transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px",
                    focusRing
                  )}
                >
                  {league.logo_url ? (
                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={league.logo_url} alt={league.name} className="size-full object-contain" />
                    </div>
                  ) : (
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary">
                      <Shield className="size-5 text-text-muted" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-semibold text-text-primary">{league.name}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-text-muted" />
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ MORE GROUNDS IN COUNTRY ═══════ */}
      {countryVenues.length > 0 && venue.country && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title={`More Grounds in ${venue.country}`} />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {countryVenues.map((v) => (
                <Link
                  key={v.id}
                  href={`/venues/${v.slug}`}
                  className={cn(
                    "flex items-center gap-4 rounded-xl border border-border bg-surface p-4 transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px",
                    focusRing
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-semibold text-text-primary">{v.name}</p>
                    {v.city && <p className="mt-0.5 text-body-sm text-text-muted">{v.city}</p>}
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-text-muted" />
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ STRUCTURED DATA ═══════ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "StadiumOrArena",
            name: venue.name,
            url: `${SITE_URL}/venues/${venue.slug}`,
            address: venue.city
              ? {
                  "@type": "PostalAddress",
                  addressLocality: venue.city,
                  addressRegion: venue.region ?? undefined,
                  addressCountry: venue.country ?? undefined,
                }
              : undefined,
            maximumAttendeeCapacity: venue.capacity ? Number(venue.capacity) : undefined,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Venues", href: "/venues" },
            { name: venue.name },
          ])),
        }}
      />
    </>
  )
}
