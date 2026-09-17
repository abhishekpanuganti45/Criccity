import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { SITE_URL, SITE_NAME } from "@/lib/constants"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { cn, focusRing } from "@/lib/utils"
import { getAllLeagues } from "@/lib/supabase/league-queries"
import { breadcrumbJsonLd } from "@/lib/seo"
import { Trophy } from "lucide-react"

export const revalidate = 86400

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
  },
  twitter: {
    card: "summary_large_image",
    title: "Cricket Leagues & Tournaments — CricCity",
    description: "Explore cricket leagues and tournaments from around the world on CricCity.",
  },
}

export default async function LeaguesPage() {
  const leagues = await getAllLeagues()

  return (
    <PageWrapper>
      <Navbar />
      <Section>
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
                <Link
                  key={league.id}
                  href={`/leagues/${league.slug}`}
                  className={cn("group block h-full", focusRing)}
                >
                  <Card variant="interactive" className="flex h-full items-center gap-3 p-2.5 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0">
                    {league.logo_url ? (
                      <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md sm:size-auto sm:aspect-video sm:rounded-none">
                        <Image
                          src={league.logo_url}
                          alt={league.name}
                          fill
                          className="object-contain p-4 transition-transform duration-moderate ease-default group-hover:scale-[1.02] sm:object-cover sm:p-0"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary sm:size-auto sm:aspect-video sm:rounded-none">
                        <Trophy className="size-6 text-text-muted sm:size-8" aria-hidden="true" />
                      </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:gap-1 sm:p-4">
                      <h3 className="text-body font-semibold text-text-primary line-clamp-1 sm:text-h4 sm:line-clamp-none">
                        {league.name}
                      </h3>
                      {league.country && (
                        <p className="text-caption text-text-muted">{league.country}</p>
                      )}
                    </div>
                  </Card>
                </Link>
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
