import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { BarChart3 } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { getMostWicketsEntries } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} Most Wickets ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `Most wickets leaderboard — top wicket takers in ${ctx.league.name} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/most-wickets/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function MostWicketsPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const entries = ctx.seasonId
    ? await getMostWicketsEntries(ctx.seasonId, 25)
    : []

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} Most Wickets — Top Wicket Takers {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          Leading wicket-takers in {ctx.league.name} {ctx.currentSeason?.label ?? ""} — bowling averages, economy rates, and spell breakdowns for the top bowlers this season.
        </p>
      </Container>
      <Container>
        {entries.length === 0 ? (
          <EmptyState
            icon={<BarChart3 />}
            title="Statistics aren't available yet"
            description="Bowling stats will appear here once matches have been played this season."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry, i) => {
              const rank = i + 1
              const isFirst = rank === 1
              return (
                <div
                  key={entry.player.id}
                  className={cn(
                    "flex flex-col rounded-xl border bg-surface",
                    "border-purple-cap/40"
                  )}
                >
                  <div className="flex items-center gap-3 px-4 pt-4 pb-3">
                    <div
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-full text-body-lg font-bold",
                        isFirst
                          ? "bg-purple-cap text-white"
                          : "bg-background-secondary text-text-muted"
                      )}
                    >
                      {rank}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-bold text-text-primary">
                        {entry.player.full_name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {entry.team?.logo_url && (
                          <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={entry.team.logo_url}
                              alt={entry.team.short_name ?? ""}
                              width={20}
                              height={20}
                              className="size-full object-contain"
                            />
                          </div>
                        )}
                        <span className="text-body-sm text-text-muted">
                          {entry.team?.short_name ?? ""}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-h3 font-bold tabular-nums text-purple-cap">
                        {entry.wickets}
                      </p>
                      <p className="text-caption text-text-muted">Wkts</p>
                    </div>
                  </div>

                  <div className="flex border-t border-border/50 px-4 py-3">
                    {[
                      { label: "Mat", value: entry.matches },
                      { label: "Inn", value: entry.innings },
                      { label: "Econ", value: entry.economy != null ? Number(entry.economy).toFixed(2) : "-" },
                      { label: "Avg", value: entry.average != null ? Number(entry.average).toFixed(2) : "-" },
                    ].map((s) => (
                      <div key={s.label} className="flex-1 text-center">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                          {s.label}
                        </p>
                        <p className="mt-0.5 text-body-sm font-bold tabular-nums text-text-primary">
                          {s.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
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
          { name: "Most Wickets" },
        ])),
      }}
    />
    </>
  )
}
