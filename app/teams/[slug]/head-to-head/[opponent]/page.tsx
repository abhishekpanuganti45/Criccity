import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { breadcrumbJsonLd } from "@/lib/seo"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { getTeamBySlug } from "@/lib/supabase/team-queries"
import {
  getH2HMatches,
  getH2HInnings,
  computeH2HStats,
  computeAdditionalStats,
} from "@/lib/supabase/head-to-head-queries"
import { HeadToHeadHeader } from "@/components/cricket/head-to-head/head-to-head-header"
import { HeadToHeadStats } from "@/components/cricket/head-to-head/head-to-head-stats"
import { HeadToHeadMatchHistory } from "@/components/cricket/head-to-head/head-to-head-match-history"

export const revalidate = 259200

export function generateStaticParams() {
  return []
}

interface PageProps {
  params: Promise<{ slug: string; opponent: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, opponent } = await params
  const [teamA, teamB] = await Promise.all([
    getTeamBySlug(slug),
    getTeamBySlug(opponent),
  ])

  if (!teamA || !teamB) {
    return { title: "Head to Head | CricCity" }
  }

  const title = `${teamA.short_name} vs ${teamB.short_name} Head to Head Record | CricCity`
  const description = `${teamA.name} vs ${teamB.name} head-to-head record, match history, wins, and statistics on CricCity.`

  return {
    title,
    description,
    openGraph: {
      title: `${teamA.short_name} vs ${teamB.short_name} Head to Head | CricCity`,
      description,
      url: `${SITE_URL}/teams/${slug}/head-to-head/${opponent}`,
      siteName: SITE_NAME,
      type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
    },
    twitter: { card: "summary_large_image", site: TWITTER_HANDLE },
    alternates: { canonical: `${SITE_URL}/teams/${slug}/head-to-head/${opponent}` },
  }
}

export default async function HeadToHeadPage({ params }: PageProps) {
  const { slug, opponent } = await params
  const [teamA, teamB] = await Promise.all([
    getTeamBySlug(slug),
    getTeamBySlug(opponent),
  ])

  if (!teamA || !teamB) {
    return (
      <Section>
        <Container className="py-20 text-center">
          <h1 className="text-h1 font-bold text-text-primary">Team not found</h1>
          <p className="mt-3 text-body-lg text-text-secondary">
            One or both teams could not be found.
          </p>
          <Link
            href="/teams"
            className={cn(
              "mt-6 inline-flex h-10 items-center rounded-md bg-brand px-5 text-button font-medium text-brand-text transition-colors duration-fast hover:bg-brand-hover",
              focusRing
            )}
          >
            Browse Teams
          </Link>
        </Container>
      </Section>
    )
  }

  const matches = await getH2HMatches(teamA.id, teamB.id)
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

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Teams", href: "/teams" },
    { name: teamA.name, href: `/teams/${slug}` },
    { name: `vs ${teamB.short_name}` },
  ]

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{teamA.name} vs {teamB.name} Head-to-Head Record & Stats</h1>
      <Section className="py-4 md:py-6">
        <Container>
          <Breadcrumb items={breadcrumbs.map((b) => ({ label: b.name, href: b.href }))} />

          <Link
            href={`/teams/${slug}`}
            className={cn(
              "mt-4 inline-flex items-center gap-1.5 text-body-sm font-medium text-text-secondary transition-colors hover:text-text-primary",
              focusRing
            )}
          >
            <ArrowLeft className="size-4" />
            Back to {teamA.short_name}
          </Link>

          <h2 className="mt-4 text-h2 font-bold tracking-tight text-text-primary sm:text-h1">
            {teamA.name} vs {teamB.name}
          </h2>
          <p className="mt-1 text-body text-text-secondary">
            Head-to-head record and match history between {teamA.name} and {teamB.name}.
            {stats.totalMatches > 0
              ? ` These two teams have faced each other ${stats.totalMatches} time${stats.totalMatches !== 1 ? "s" : ""}. ${teamA.short_name} ${stats.teamAWins === 1 ? "has" : "have"} won ${stats.teamAWins} match${stats.teamAWins !== 1 ? "es" : ""} while ${teamB.short_name} ${stats.teamBWins === 1 ? "has" : "have"} won ${stats.teamBWins} match${stats.teamBWins !== 1 ? "es" : ""}${stats.noResult > 0 ? `, with ${stats.noResult} ending in no result or a tie` : ""}.${stats.teamAHighest ? ` ${teamA.short_name}'s highest score in these encounters is ${stats.teamAHighest}.` : ""}${stats.teamBHighest ? ` ${teamB.short_name}'s highest score is ${stats.teamBHighest}.` : ""}`
              : ` These two teams have not played against each other yet.`}
          </p>
        </Container>
      </Section>

      {/* Header visual */}
      <Section className="py-0 md:py-0">
        <Container>
          <HeadToHeadHeader
            teamA={{ name: teamA.name, short_name: teamA.short_name, logo_url: teamA.logo_url }}
            teamB={{ name: teamB.name, short_name: teamB.short_name, logo_url: teamB.logo_url }}
          />
        </Container>
      </Section>

      {stats.totalMatches === 0 ? (
        <Section>
          <Container>
            <EmptyState
              title="No matches found"
              description={`${teamA.name} and ${teamB.name} have not played each other yet.`}
            />
          </Container>
        </Section>
      ) : (
        <>
          {/* Stats */}
          <Section className="py-6 md:py-8">
            <Container>
              <HeadToHeadStats
                stats={stats}
                additionalStats={additionalStats}
                teamA={{ short_name: teamA.short_name }}
                teamB={{ short_name: teamB.short_name }}
              />
            </Container>
          </Section>

          {/* Match History */}
          <Section className="py-6 md:py-8">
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
