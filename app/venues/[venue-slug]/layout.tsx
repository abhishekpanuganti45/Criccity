import { notFound } from "next/navigation"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Divider } from "@/components/ui/divider"
import { VenueProfileHeader } from "@/components/cricket/venue-profile-header"
import { getVenueBySlug } from "@/lib/supabase/venue-queries"

export default async function VenueLayout({
  params,
  children,
}: {
  params: Promise<{ "venue-slug": string }>
  children: React.ReactNode
}) {
  const { "venue-slug": venueSlug } = await params
  const venue = await getVenueBySlug(venueSlug)
  if (!venue) notFound()

  const basePath = `/venues/${venue.slug}`

  return (
    <PageWrapper>
      <VenueProfileHeader
        venueName={venue.name}
        venueLocation={(() => {
          const parts = [venue.city, venue.region].filter(Boolean).join(", ")
          if (!parts && !venue.country) return null
          if (!parts) return venue.country
          if (!venue.country) return parts
          return `${parts} • ${venue.country}`
        })()}
        basePath={basePath}
      />
      {children}
      <Divider />
      <Footer />
    </PageWrapper>
  )
}
