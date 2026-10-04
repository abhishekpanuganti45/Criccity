import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Award } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { getVenueBySlug } from "@/lib/supabase/venue-queries"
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
  const title = `${venue.name} — Records | CricCity`
  const description = `Cricket records at ${venue.name} on CricCity.`
  const url = `${SITE_URL}/venues/${venueSlug}/records`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function VenueRecordsPage({
  params,
}: {
  params: Promise<{ "venue-slug": string }>
}) {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) notFound()

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{venue.name} Cricket Ground Records</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
          Records
        </h2>
        <EmptyState
          className="mt-8"
          icon={<Award />}
          title="No records available"
          description="Venue records will appear here once more match data is added."
        />
      </Container>
    </Section>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Venues", href: "/venues" },
          { name: venue.name, href: `/venues/${venueSlug}` },
          { name: "Records" },
        ])),
      }}
    />
    </>
  )
}
