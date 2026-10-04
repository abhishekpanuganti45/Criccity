import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Trophy } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { PointsTableFull } from "@/components/cricket/points-table-full"
import { EmptyState } from "@/components/ui/empty-state"
import { getPointsTable, getSeasonPointsConfig } from "@/lib/supabase/league-queries"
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
  const title = `${ctx.league.name} Points Table ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `Current standings and points table for ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/points-table/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function PointsTablePage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const [pointsTable, pointsConfig] = await Promise.all([
    ctx.seasonId ? getPointsTable(ctx.seasonId) : Promise.resolve([]),
    ctx.seasonId ? getSeasonPointsConfig(ctx.seasonId, ctx.league.id) : Promise.resolve(null),
  ])

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Points Table & Standings {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          Live {ctx.league.name} {ctx.currentSeason?.label ?? ""} standings — wins, losses, net run rate, and qualification status for every team in the competition.
        </p>
      </Container>
    </Section>
    <Section>
      <Container>
        {pointsTable.length === 0 ? (
          <EmptyState
            icon={<Trophy />}
            title="Points table isn't available yet"
            description="Standings will appear here once matches have been played this season."
          />
        ) : (
          <PointsTableFull
            rows={pointsTable.map((row, i) => ({
              position: row.position ?? i + 1,
              team: { name: row.team.name, shortName: row.team.short_name, logoUrl: row.team.logo_url ?? undefined },
              played: row.played,
              won: row.won,
              lost: row.lost,
              tied: row.tied,
              noResult: row.no_result,
              netRunRate: row.net_run_rate >= 0 ? `+${row.net_run_rate.toFixed(3)}` : row.net_run_rate.toFixed(3),
              points: row.points,
              bonusPoints: row.bonus_points,
            }))}
            qualificationLine={pointsConfig?.playoff_qualification_spots ?? 4}
            showBonus={pointsConfig?.bonus_enabled ?? false}
          />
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
          { name: "Points Table" },
        ])),
      }}
    />
    </>
  )
}
