import type { Metadata } from "next"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { PageHero } from "@/components/layout/page-hero"
import { LeagueCoverCard } from "@/components/league-cover-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getAllLeagues } from "@/lib/supabase/league-queries"
import { breadcrumbJsonLd } from "@/lib/seo"
import { Trophy } from "lucide-react"

export const revalidate = 604800

export const metadata: Metadata = {
  title: "Cricket Leagues & Tournaments | CricCity",
  description: "Explore cricket leagues and tournaments from around the world — IPL, BBL, PSL, CPL, and more on CricCity.",
  alternates: { canonical: `${SITE_URL}/leagues` },
  openGraph: {
    title: "Cricket Leagues & Tournaments — CricCity",
    description: "Explore cricket leagues and tournaments from around the world — IPL, BBL, PSL, CPL, and more.",
    url: `${SITE_URL}/leagues`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cricket Leagues & Tournaments — CricCity",
    description: "Explore cricket leagues and tournaments from around the world on CricCity.",
    site: TWITTER_HANDLE,
  },
}

export default async function LeaguesPage() {
  const leagues = await getAllLeagues()

  return (
    <PageWrapper>
      <Navbar />
      <PageHero
        title="Leagues & Tournaments"
        subtitle="Explore T20 and franchise cricket leagues from around the world — schedules, points tables, stats and results."
        icon={Trophy}
        orbA="bg-indigo-500/40"
        orbB="bg-fuchsia-500/25"
      />
      <Section className="!pt-10 md:!pt-12">
        <Container>
          {leagues.length === 0 ? (
            <EmptyState
              icon={<Trophy />}
              title="No leagues available"
              description="Leagues and tournaments will appear here once they're added."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {leagues.map((league) => (
                <LeagueCoverCard
                  key={league.id}
                  slug={league.slug}
                  name={league.name}
                  shortName={league.short_name ?? league.slug.toUpperCase()}
                  country={league.country}
                  format={league.format}
                />
              ))}
            </div>
          )}
        </Container>
      </Section>
      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Leagues" },
          ])),
        }}
      />
    </PageWrapper>
  )
}
