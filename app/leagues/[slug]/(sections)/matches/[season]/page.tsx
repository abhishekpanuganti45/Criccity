import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { getCompletedMatchesWithInnings } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { MatchesContent, MatchesLoadingSkeleton } from "./matches-content"

export const revalidate = 259200

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} Match Results — ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `Completed match results and scores for ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/matches/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function MatchesPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const { matches, innings } = ctx.seasonId
    ? await getCompletedMatchesWithInnings(ctx.seasonId)
    : { matches: [], innings: [] }

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Match Results & Scores {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="mt-3 text-body text-text-secondary">
          {`Browse all ${matches.length > 0 ? `${matches.length} completed` : ""} match results and scores from the ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} season. Each match includes full scorecards, team line-ups, toss details, and venue information.`}
        </p>
      </Container>
      <Container>
        <Suspense fallback={<MatchesLoadingSkeleton />}>
          <MatchesContent matches={matches} innings={innings} basePath={`${ctx.basePath}/matches/${season}`} />
        </Suspense>
      </Container>
    </Section>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Leagues", href: "/leagues" },
          { name: ctx.league.name, href: ctx.basePath },
          { name: season },
          { name: "Matches" },
        ])),
      }}
    />
    </>
  )
}
