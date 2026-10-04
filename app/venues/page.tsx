import type { Metadata } from "next"
import { Suspense } from "react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { getAllVenues, type VenueListItem } from "@/lib/supabase/venue-queries"
import { Skeleton } from "@/components/ui/skeleton"
import { VenuesGrid } from "./venues-grid"
import { breadcrumbJsonLd } from "@/lib/seo"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"

export const metadata: Metadata = {
  title: "Cricket Venues & Stadiums | CricCity",
  description: "Explore cricket stadiums and venues, including locations, capacities, teams and matches on CricCity.",
  alternates: { canonical: `${SITE_URL}/venues` },
  openGraph: {
    title: "Cricket Venues & Stadiums — CricCity",
    description: "Explore cricket stadiums and venues, including locations, capacities, teams and matches.",
    url: `${SITE_URL}/venues`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cricket Venues & Stadiums — CricCity",
    description: "Explore cricket stadiums and venues on CricCity.",
    site: TWITTER_HANDLE,
  },
}

function VenuesLoadingSkeleton() {
  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-surface overflow-hidden">
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="p-4 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

export type VenueWithHomeTeams = VenueListItem

export const revalidate = 1728000

export default async function VenuesPage() {
  const venues = await getAllVenues()

  const countries = Array.from(new Set(venues.map((v) => v.country).filter(Boolean) as string[])).sort()

  return (
    <PageWrapper>
      <Navbar />
      <Section className="!pt-6 md:!pt-12">
        <Container>
          <h1 className="mb-8 flex items-center justify-center gap-0 text-h2 font-bold tracking-tight text-text-primary">Cricket Venues <span aria-hidden="true">🌍</span></h1>
          <Suspense fallback={<VenuesLoadingSkeleton />}>
            <VenuesGrid venues={venues} countries={countries} />
          </Suspense>
        </Container>
      </Section>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Venues" },
          ])),
        }}
      />
    </PageWrapper>
  )
}
