import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { SquadFilter } from "@/components/cricket/squad-filter"
import {
  getTeamBySlug,
  getTeamSquadSeasons,
  getTeamSeasonSquad,
} from "@/lib/supabase/team-queries"
import { breadcrumbJsonLd } from "@/lib/seo"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) return { title: "Team not found | CricCity" }
  const title = `${team.name} Squad — Current Players | CricCity`
  const description = `Full squad list, player roles, batting and bowling styles for ${team.name}. View the complete ${team.short_name} roster on CricCity.`
  const url = `${SITE_URL}/teams/${slug}/squad`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamSquadPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const seasons = await getTeamSquadSeasons(team.id)

  const squadsBySeason: Record<string, Awaited<ReturnType<typeof getTeamSeasonSquad>>> = {}
  await Promise.all(
    seasons.map(async (s) => {
      squadsBySeason[s.season_id] = await getTeamSeasonSquad(team.id, s.season_id)
    })
  )

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{team.name} Squad & Players</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <SquadFilter seasons={seasons} squadsBySeason={squadsBySeason} />
      </Container>
    </Section>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Teams", href: "/teams" },
          { name: team.name, href: `/teams/${team.slug}` },
          { name: "Squad" },
        ])),
      }}
    />
    </>
  )
}
