import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { getSeasonAllMatches } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { FixturesContent, FixturesLoadingSkeleton } from "./fixtures-content"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} Fixtures & Schedule — ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `Full fixtures, schedule, and results for ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/fixtures/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function FixturesPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const matches = ctx.seasonId
    ? await getSeasonAllMatches(ctx.seasonId)
    : []

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Fixtures & Schedule {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          Browse the full {ctx.league.name} {ctx.currentSeason?.label ?? ""} schedule — upcoming fixtures, match dates, venues, and kick-off times. Stay updated with the latest fixture changes throughout the season.
        </p>
      </Container>
      <Container>
        <div>
          <Suspense fallback={<FixturesLoadingSkeleton />}>
            <FixturesContent
              matches={matches}
            />
          </Suspense>
        </div>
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
          { name: "Fixtures" },
        ])),
      }}
    />
    </>
  )
}
