import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { getLeagueContext } from "../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import {
  getTrophyCabinet,
  getChampionshipLeaderboard,
  getLeagueAllTimeRecords,
  getSeasonHistories,
} from "@/lib/supabase/league-history-queries"
import { TrophyCabinet } from "@/components/cricket/league-history/trophy-cabinet"
import { LeagueRecords } from "@/components/cricket/league-history/league-records"
import { SeasonHistory } from "@/components/cricket/league-history/season-history"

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
  const title = `${league.name} History — Champions, Records & Season Archive | CricCity`
  const description = `${league.name} complete history: champions, trophy cabinet, all-time records, and season-by-season archive on CricCity.`
  const url = `${SITE_URL}/leagues/${slug}/history`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function LeagueHistoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const ctx = await getLeagueContext(slug)
  if (!ctx) notFound()

  const { league } = ctx

  const [trophyCabinet, leaderboard, records, seasonHistories] = await Promise.all([
    getTrophyCabinet(league.id),
    getChampionshipLeaderboard(league.id),
    getLeagueAllTimeRecords(league.id),
    getSeasonHistories(league.id),
  ])

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: league.name, href: `/leagues/${slug}` },
    { name: "History" },
  ]

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{league.name} History — Champions, Records & Season Archive</h1>
      <Section>
        <Container>
          <p className="sr-only">
            Complete {league.name} history — past champions, title winners, all-time records, and a season-by-season archive of results and milestones.
          </p>
        </Container>
      </Section>
      {/* Trophy Cabinet + Leaderboard */}
      <Section>
        <Container>
          <div className="mt-5">
            <TrophyCabinet entries={trophyCabinet} leaderboard={leaderboard} />
          </div>
        </Container>
      </Section>

      {/* League Records */}
      <Section>
        <Container>
          <div className="mt-5">
            <LeagueRecords records={records} />
          </div>
        </Container>
      </Section>

      {/* Season History */}
      <Section>
        <Container>
          <div className="mt-5">
            <SeasonHistory seasons={seasonHistories} />
          </div>
        </Container>
      </Section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)),
        }}
      />
    </>
  )
}
