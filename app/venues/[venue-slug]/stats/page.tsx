import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BarChart3, CircleDot, CheckCircle, TrendingUp, TrendingDown, Swords, Target } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { getVenueBySlug, getVenueStats } from "@/lib/supabase/venue-queries"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "venue-slug": string }>
}): Promise<Metadata> {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) return { title: "Venue not found | CricCity" }
  const title = `${venue.name} — Stats | CricCity`
  const description = `Cricket statistics at ${venue.name} on CricCity.`
  const url = `${SITE_URL}/venues/${venueSlug}/stats`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function VenueStatsPage({
  params,
}: {
  params: Promise<{ "venue-slug": string }>
}) {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) notFound()

  const stats = await getVenueStats(venue.id)

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{venue.name} Cricket Ground Statistics</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
          Venue Stats
        </h2>

        {stats.completedMatches === 0 ? (
          <EmptyState
            className="mt-8"
            icon={<BarChart3 />}
            title="Statistics aren't available yet"
            description="Stats will appear here once matches are played at this venue."
          />
        ) : (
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
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                  <CheckCircle className="size-3.5 text-emerald-500" />
                  <span>Completed</span>
                </div>
                <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{stats.completedMatches}</p>
              </div>
              {stats.avgFirstInningsScore && (
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <BarChart3 className="size-3.5 text-indigo-500" />
                    <span>Avg 1st Inn</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{stats.avgFirstInningsScore}</p>
                </div>
              )}

              {stats.highestTotal && (
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <TrendingUp className="size-3.5 text-emerald-500" />
                    <span>Highest Total</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">
                    {stats.highestTotal.runs}/{stats.highestTotal.wickets}
                  </p>
                </div>
              )}
              {stats.lowestTotal && (
                <div className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                    <TrendingDown className="size-3.5 text-red-500" />
                    <span>Lowest Total</span>
                  </div>
                  <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">
                    {stats.lowestTotal.runs}/{stats.lowestTotal.wickets}
                  </p>
                </div>
              )}

              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                  <Swords className="size-3.5 text-amber-500" />
                  <span>Bat First Wins</span>
                </div>
                <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{stats.battingFirstWins}</p>
                {stats.completedMatches > 0 && (
                  <p className="mt-0.5 text-caption text-text-muted">
                    {Math.round((stats.battingFirstWins / stats.completedMatches) * 100)}%
                  </p>
                )}
              </div>
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 text-caption uppercase tracking-wider text-text-muted">
                  <Target className="size-3.5 text-green-500" />
                  <span>Chasing Wins</span>
                </div>
                <p className="mt-0.5 text-h3 font-bold tabular-nums text-text-primary">{stats.battingSecondWins}</p>
                {stats.completedMatches > 0 && (
                  <p className="mt-0.5 text-caption text-text-muted">
                    {Math.round((stats.battingSecondWins / stats.completedMatches) * 100)}%
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Container>
    </Section>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Venues", href: "/venues" },
          { name: venue.name, href: `/venues/${venueSlug}` },
          { name: "Stats" },
        ])),
      }}
    />
  </>
  )
}
