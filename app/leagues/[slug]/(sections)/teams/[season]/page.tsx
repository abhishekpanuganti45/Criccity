import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME } from "@/lib/constants"
import { Users } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { TeamCard } from "@/components/cricket/team-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getSeasonTeams } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"

export const revalidate = 86400

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} Teams | CricCity`
  const description = `All teams participating in ${ctx.league.name} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/teams`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" },
    twitter: { card: "summary_large_image", title, description },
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
    <Section>
      <Container>
        {teams.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={<Users />}
            title="No teams available"
            description="Teams participating in this league will show up here."
          />
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {teams.map((team) => (
              <TeamCard
                key={team.id}
                name={team.name}
                shortName={team.short_name}
                logoUrl={team.logo_url ?? undefined}
                href={`/teams/${team.slug}`}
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
