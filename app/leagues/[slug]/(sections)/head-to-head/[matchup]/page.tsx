import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { breadcrumbJsonLd } from "@/lib/seo"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { getLeagueContext } from "../../../_lib/get-league-context"
import {
  getLeagueH2HMatches,
  getH2HInnings,
  computeH2HStats,
  computeAdditionalStats,
} from "@/lib/supabase/head-to-head-queries"
import { getAllLeagueTeams } from "@/lib/supabase/league-queries"
import { HeadToHeadStats } from "@/components/cricket/head-to-head/head-to-head-stats"
import { HeadToHeadMatchHistory } from "@/components/cricket/head-to-head/head-to-head-match-history"
import { H2HTeamPicker } from "../h2h-team-picker"
import { resolveMatchupTeams } from "./resolve-matchup"
import { H2HSeasonBreakdown } from "./h2h-season-breakdown"
import { H2HVenueBreakdown } from "./h2h-venue-breakdown"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

interface PageProps {
  params: Promise<{ slug: string; matchup: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, matchup } = await params
  const ctx = await getLeagueContext(slug)
  if (!ctx) return { title: "League not found | CricCity" }

  const teams = await resolveMatchupTeams(matchup, ctx.league.id)
  if (!teams) {
    return { title: `Head-to-Head | ${ctx.league.name} | CricCity` }
  }

  const { teamA, teamB } = teams
  const title = `${teamA.short_name} vs ${teamB.short_name} H2H — ${ctx.league.name} | CricCity`
  const description = `${teamA.short_name} vs ${teamB.short_name} head-to-head record in ${ctx.league.name}. Check matches played, wins, losses, no results, highest and lowest scores, and complete match history.`
  const url = `${SITE_URL}/leagues/${slug}/head-to-head/${matchup}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${teamA.short_name} vs ${teamB.short_name} H2H in ${ctx.league.short_name ?? ctx.league.name} | CricCity`,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function LeagueH2HMatchupPage({ params }: PageProps) {
  const { slug, matchup } = await params
  const ctx = await getLeagueContext(slug)
  if (!ctx) notFound()

  const { league } = ctx
  const teams = await resolveMatchupTeams(matchup, league.id)

  if (!teams) {
    return (
      <Section>
        <Container className="py-20 text-center">
          <h1 className="text-h2 font-bold text-text-primary">Matchup not found</h1>
          <p className="mt-3 text-body text-text-secondary">
            Could not find the teams for this head-to-head comparison.
          </p>
          <Link
            href={`/leagues/${slug}/head-to-head`}
            className={cn(
              "mt-6 inline-flex h-10 items-center rounded-md bg-brand px-5 text-button font-medium text-brand-text transition-colors duration-fast hover:bg-brand-hover",
              focusRing
            )}
          >
            Browse Head-to-Head
          </Link>
        </Container>
      </Section>
    )
  }

  const { teamA, teamB } = teams

  const [allTeams, matches] = await Promise.all([
    getAllLeagueTeams(league.id),
    getLeagueH2HMatches(league.id, teamA.id, teamB.id),
  ])
  const matchIds = matches.map((m) => m.id)
  const innings = await getH2HInnings(matchIds)

  const stats = computeH2HStats(matches, innings, teamA.id, teamB.id)
  const additionalStats = computeAdditionalStats(
    matches,
    teamA.id,
    teamB.id,
    teamA.short_name,
    teamB.short_name
  )

  // Season breakdown
  const seasonMap = new Map<string, { label: string; teamAWins: number; teamBWins: number; total: number }>()
  for (const m of matches) {
    const label = m.season?.label ?? "Unknown"
    let entry = seasonMap.get(label)
    if (!entry) entry = { label, teamAWins: 0, teamBWins: 0, total: 0 }
    entry.total++
    if (m.winner?.id === teamA.id) entry.teamAWins++
    else if (m.winner?.id === teamB.id) entry.teamBWins++
    seasonMap.set(label, entry)
  }
  const seasonBreakdown = Array.from(seasonMap.values())

  // Venue breakdown
  const venueMap = new Map<string, { name: string; city: string | null; teamAWins: number; teamBWins: number; total: number }>()
  for (const m of matches) {
    if (!m.venue) continue
    const key = m.venue.name
    let entry = venueMap.get(key)
    if (!entry) entry = { name: m.venue.name, city: m.venue.city, teamAWins: 0, teamBWins: 0, total: 0 }
    entry.total++
    if (m.winner?.id === teamA.id) entry.teamAWins++
    else if (m.winner?.id === teamB.id) entry.teamBWins++
    venueMap.set(key, entry)
  }
  const venueBreakdown = Array.from(venueMap.values()).sort((a, b) => b.total - a.total)

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: league.name, href: `/leagues/${slug}` },
    { name: "Head to Head", href: `/leagues/${slug}/head-to-head` },
    { name: `${teamA.short_name} vs ${teamB.short_name}` },
  ]

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{teamA.name} vs {teamB.name} Head-to-Head Record — {league.name}</h1>
      <Section>
        <Container>
          <div>
            <H2HTeamPicker
              teams={allTeams}
              leagueSlug={slug}
              initialTeamA={teamA}
              initialTeamB={teamB}
            />
          </div>
        </Container>
      </Section>

      {stats.totalMatches === 0 ? (
        <Section>
          <Container>
            <EmptyState
              title="No matches found"
              description={`${teamA.name} and ${teamB.name} have not played each other in ${league.name} yet.`}
            />
          </Container>
        </Section>
      ) : (
        <>
          <Section>
            <Container>
              <HeadToHeadStats
                stats={stats}
                additionalStats={additionalStats}
                teamA={{ short_name: teamA.short_name }}
                teamB={{ short_name: teamB.short_name }}
              />
            </Container>
          </Section>

          {/* Season breakdown */}
          {seasonBreakdown.length > 0 && (
            <Section>
              <Container>
                <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
                  By Season
                </h2>
                <div className="mt-4">
                  <H2HSeasonBreakdown
                    seasons={seasonBreakdown}
                    teamAShortName={teamA.short_name}
                    teamBShortName={teamB.short_name}
                  />
                </div>
              </Container>
            </Section>
          )}

          {/* Venue breakdown */}
          {venueBreakdown.length > 0 && (
            <Section>
              <Container>
                <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
                  By Venue
                </h2>
                <div className="mt-4">
                  <H2HVenueBreakdown
                    venues={venueBreakdown}
                    teamAShortName={teamA.short_name}
                    teamBShortName={teamB.short_name}
                  />
                </div>
              </Container>
            </Section>
          )}

          {/* Full match history */}
          <Section>
            <Container>
              <HeadToHeadMatchHistory matches={matches} innings={innings} />
            </Container>
          </Section>
        </>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)),
        }}
      />
    </>
  )
}
