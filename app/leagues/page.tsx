import type { Metadata } from "next"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { LeagueCoverCard } from "@/components/league-cover-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getAllLeagues } from "@/lib/supabase/league-queries"
import { breadcrumbJsonLd } from "@/lib/seo"
import { Trophy } from "lucide-react"

export const revalidate = 1728000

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
      <Section className="!pt-6 md:!pt-12">
        <Container>
          <h1 className="mb-8 flex items-center justify-center gap-0 text-h2 font-bold tracking-tight text-text-primary">Leagues & Tournaments<span aria-hidden="true">🏆</span></h1>

          {leagues.length === 0 ? (
            <EmptyState
              icon={<Trophy />}
              title="No leagues available"
              description="Leagues and tournaments will appear here once they're added."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
