import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { MapPin } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { VenueCard } from "@/components/cricket/venue-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getSeasonVenues } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} Venues & Grounds ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `All venues and grounds hosting ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} matches on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/venues/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function VenuesPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const venues = ctx.seasonId
    ? await getSeasonVenues(ctx.seasonId)
    : []

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Venues & Grounds {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          Cricket grounds hosting {ctx.league.name} {ctx.currentSeason?.label ?? ""} matches — venue details, locations, and match schedules for each stadium.
        </p>
      </Container>
      <Container>
        {venues.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={<MapPin />}
            title="No venues available"
            description="Venues hosting matches for this league will show up here."
          />
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((venue) => (
              <VenueCard
                key={venue.id}
                name={venue.name}
                city={venue.city ?? ""}
                country={venue.country ?? undefined}
                capacity={venue.capacity ?? undefined}
                imageUrl={venue.image_url ?? undefined}
                href={`/venues/${venue.slug}`}
              />
            ))}
          </div>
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
          { name: season },
          { name: "Venues" },
        ])),
      }}
    />
    </>
  )
}
