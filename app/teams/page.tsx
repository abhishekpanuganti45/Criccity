import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"
import { Suspense } from "react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { PageHero } from "@/components/layout/page-hero"
import { getAllTeams } from "@/lib/supabase/team-queries"
import { Skeleton } from "@/components/ui/skeleton"
import { TeamsGrid } from "./teams-grid"
import { breadcrumbJsonLd } from "@/lib/seo"
import { Users } from "lucide-react"

export const metadata: Metadata = {
  title: "Cricket Teams | CricCity",
  description: "Explore cricket teams, squads, fixtures, matches, records and team information on CricCity.",
  alternates: { canonical: `${SITE_URL}/teams` },
  openGraph: {
    title: "Cricket Teams — CricCity",
    description: "Explore cricket teams, squads, fixtures, matches, records and team information.",
    url: `${SITE_URL}/teams`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cricket Teams — CricCity",
    description: "Explore cricket teams, squads, fixtures, matches, records and team information on CricCity.",
    site: TWITTER_HANDLE,
  },
}

function TeamsLoadingSkeleton() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="size-11 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

export const revalidate = 604800

export default async function TeamsPage() {
  const teams = await getAllTeams()

  const leagues = Array.from(new Set(teams.flatMap((t) => t.leagues))).sort()

  return (
    <PageWrapper>
      <Navbar />
      <PageHero
        title="Cricket Teams"
        subtitle="Browse franchise cricket teams across every league — squads, fixtures, head-to-head records and all-time stats."
        icon={Users}
        orbA="bg-orange-500/40"
        orbB="bg-rose-500/25"
      />
      <Section className="!pt-10 md:!pt-12">
        <Container>
          <Suspense fallback={<TeamsLoadingSkeleton />}>
            <TeamsGrid teams={teams} leagues={leagues} />
          </Suspense>
        </Container>
      </Section>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Teams" },
          ])),
        }}
      />
    </PageWrapper>
  )
}
