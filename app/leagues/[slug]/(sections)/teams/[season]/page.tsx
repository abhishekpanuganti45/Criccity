import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Users } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { TeamCoverCard } from "@/components/team-cover-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getSeasonTeams } from "@/lib/supabase/league-queries"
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
  const title = `${ctx.league.name} Teams ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `All teams participating in ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/teams/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamsPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const teams = ctx.seasonId
    ? await getSeasonTeams(ctx.seasonId)
    : []

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Teams & Squads {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          All teams competing in {ctx.league.name} {ctx.currentSeason?.label ?? ""} — squad lists, team profiles, and season rosters at a glance.
        </p>
      </Container>
      <Container>
        {teams.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={<Users />}
            title="No teams available"
            description="Teams participating in this league will show up here."
          />
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {teams.map((team) => (
              <TeamCoverCard
                key={team.id}
                slug={team.slug}
                name={team.name}
                shortName={team.short_name}
                logoUrl={team.logo_url}
                city={team.city}
                country={team.country}
                leagues={[]}
                primaryColor={team.primary_color}
                secondaryColor={team.secondary_color}
                compact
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
          { name: "Teams" },
        ])),
      }}
    />
    </>
  )
}
