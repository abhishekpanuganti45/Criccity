import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { getLeagueContext } from "../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { getAllLeagueTeams } from "@/lib/supabase/league-queries"
import { getLeagueAllMatchups } from "@/lib/supabase/head-to-head-queries"
import { H2HTeamPicker } from "./h2h-team-picker"
import { H2HMatchupCard } from "./h2h-matchup-card"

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
  const ctx = await getLeagueContext(slug)
  if (!ctx) return { title: "League not found | CricCity" }

  const { league } = ctx
  const title = `${league.name} Head-to-Head Records & Comparisons | CricCity`
  const description = `Compare head-to-head records between ${league.name} teams. Check wins, losses, match history and stats for every rivalry.`
  const url = `${SITE_URL}/leagues/${slug}/head-to-head`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function LeagueH2HPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const ctx = await getLeagueContext(slug)
  if (!ctx) notFound()

  const { league } = ctx

  const [teams, matchups] = await Promise.all([
    getAllLeagueTeams(league.id),
    getLeagueAllMatchups(league.id),
  ])

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: league.name, href: `/leagues/${slug}` },
    { name: "Head to Head" },
  ]

  const topMatchups = matchups.slice(0, 10)

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{league.name} Head-to-Head Records & Comparisons</h1>
      <Section>
        <Container>
          <p className="sr-only">
            Compare head-to-head records between {league.name} teams — pick any two sides to see wins, losses, match history, and rivalry stats.
          </p>
        </Container>
      </Section>
      <Section>
        <Container>
          <div className="mt-4">
            <H2HTeamPicker teams={teams} leagueSlug={slug} />
          </div>
        </Container>
      </Section>

      {topMatchups.length > 0 && (
        <Section>
          <Container>
            <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
              Popular Rivalries
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {topMatchups.map((m) => (
                <H2HMatchupCard
                  key={`${m.teamA.id}_${m.teamB.id}`}
                  teamA={m.teamA}
                  teamB={m.teamB}
                  totalMatches={m.totalMatches}
                  teamAWins={m.teamAWins}
                  teamBWins={m.teamBWins}
                  leagueSlug={slug}
                />
              ))}
            </div>
          </Container>
        </Section>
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
