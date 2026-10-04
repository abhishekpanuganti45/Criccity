import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"

import { notFound } from "next/navigation"
import { CalendarDays, MapPin } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import { getTeamBySlug, getTeamUpcomingMatches } from "@/lib/supabase/team-queries"
import { breadcrumbJsonLd } from "@/lib/seo"

function formatMatchTime(time: string): string {
  const [h, m] = time.split(":").map(Number)
  const suffix = h >= 12 ? "PM" : "AM"
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`
}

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
  const title = `${team.name} Fixtures — Upcoming Matches | CricCity`
  const description = `Upcoming fixtures, match schedule, dates, venues, and timings for ${team.name}. Stay updated with the latest ${team.short_name} match calendar on CricCity.`
  const url = `${SITE_URL}/teams/${slug}/fixtures`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamFixturesPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const fixtures = await getTeamUpcomingMatches(team.id, 50)

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{team.name} Upcoming Fixtures & Schedule</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">Upcoming Fixtures</h2>

        {fixtures.length === 0 ? (
          <EmptyState
            className="mt-8 py-16"
            icon={<CalendarDays />}
            title="No fixtures available"
            description="Check back later for scheduled matches."
          />
        ) : (
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {fixtures.map((match) => (
              <div
                key={match.id}
                className={cn(
                  "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
                  "hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none"
                )}
              >
                {/* Row 1: Match number + time */}
                <div className="flex items-center justify-between">
                  <span className="text-caption font-semibold text-text-secondary">
                    {match.match_number ?? (match.stage !== 'league' ? match.stage : null) ?? match.format ?? ""}
                  </span>
                  {match.match_time && (
                    <span className="text-caption font-medium text-text-muted">
                      {formatMatchTime(match.match_time)}
                    </span>
                  )}
                </div>

                {/* Teams */}
                <div className="mt-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <TeamLogo
                      name={match.team_a.name}
                      shortName={match.team_a.short_name}
                      logoUrl={match.team_a.logo_url}
                      containerClassName="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full"
                      fallbackClassName="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-caption font-semibold text-text-muted"
                    />
                    <p className="truncate text-body font-medium text-text-primary">
                      {match.team_a.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <TeamLogo
                      name={match.team_b.name}
                      shortName={match.team_b.short_name}
                      logoUrl={match.team_b.logo_url}
                      containerClassName="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full"
                      fallbackClassName="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-caption font-semibold text-text-muted"
                    />
                    <p className="truncate text-body font-medium text-text-primary">
                      {match.team_b.name}
                    </p>
                  </div>
                </div>

                {/* Venue */}
                {match.venue && (
                  <div className="mt-3 flex items-center gap-1.5 border-t border-border-subtle pt-3 text-body-sm text-text-secondary">
                    <MapPin className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                    <span className="truncate">{match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}</span>
                  </div>
                )}
              </div>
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
          { name: "Teams", href: "/teams" },
          { name: team.name, href: `/teams/${team.slug}` },
          { name: "Fixtures" },
        ])),
      }}
    />
    </>
  )
}
