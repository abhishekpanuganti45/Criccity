import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Award } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SectionHeader } from "../../../_lib/helpers"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} Records — Season ${season} | CricCity`
  const description = `Season records for ${ctx.league.name} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/records/${season}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function RecordsPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Records & Statistics {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          All-time and season records for {ctx.league.name} {ctx.currentSeason?.label ?? ""} — highest scores, best bowling figures, and milestone performances.
        </p>
      </Container>
      <Container>
        <SectionHeader overline="Records" title={`Season ${season} records`} />
        <EmptyState
          className="mt-4"
          icon={<Award />}
          title="Records aren't available yet"
          description="Season records will appear here as more matches are played."
        />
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
          { name: "Records" },
        ])),
      }}
    />
    </>
  )
}
