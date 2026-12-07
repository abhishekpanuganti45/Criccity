import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Award } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { unstable_cache } from "next/cache"
import { getTeamBySlug } from "@/lib/supabase/team-queries"
import { createServerClient } from "@/lib/supabase/server"
import { breadcrumbJsonLd } from "@/lib/seo"

interface TeamRecord {
  id: string
  record_type: string
  value_display: string | null
  value_numeric: number | null
  achieved_on: string | null
  season: { label: string } | null
  match: { match_number: string | null } | null
}

interface BattingRecord {
  id: string
  record_type: string
  value_display: string | null
  value_numeric: number | null
  player: { full_name: string; slug: string } | null
  season: { label: string } | null
}

interface BowlingRecord {
  id: string
  record_type: string
  value_display: string | null
  value_numeric: number | null
  player: { full_name: string; slug: string } | null
  season: { label: string } | null
}

const getTeamRecords = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("team_records")
      .select(`
        id, record_type, value_display, value_numeric, achieved_on,
        season:seasons!season_id(label),
        match:matches!match_id(match_number)
      `)
      .eq("team_id", teamId)
      .order("record_type")
    return (data ?? []) as unknown as TeamRecord[]
  },
  ["team-records-list"],
  { revalidate: 86400 }
)

const getTeamBattingRecords = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("batting_records")
      .select(`
        id, record_type, value_display, value_numeric,
        player:players!player_id(full_name, slug),
        season:seasons!season_id(label)
      `)
      .eq("team_id", teamId)
      .order("record_type")
    return (data ?? []) as unknown as BattingRecord[]
  },
  ["team-batting-records-list"],
  { revalidate: 86400 }
)

const getTeamBowlingRecords = unstable_cache(
  async (teamId: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("bowling_records")
      .select(`
        id, record_type, value_display, value_numeric,
        player:players!player_id(full_name, slug),
        season:seasons!season_id(label)
      `)
      .eq("team_id", teamId)
      .order("record_type")
    return (data ?? []) as unknown as BowlingRecord[]
  },
  ["team-bowling-records-list"],
  { revalidate: 86400 }
)

function formatRecordType(type: string): string {
  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export const revalidate = 2592000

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
  const title = `${team.name} Records — All-Time Best | CricCity`
  const description = `All-time records for ${team.name} — batting, bowling, and team records on CricCity.`
  const url = `${SITE_URL}/teams/${slug}/records`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function TeamRecordsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const [teamRecords, battingRecords, bowlingRecords] = await Promise.all([
    getTeamRecords(team.id),
    getTeamBattingRecords(team.id),
    getTeamBowlingRecords(team.id),
  ])

  const hasRecords = teamRecords.length > 0 || battingRecords.length > 0 || bowlingRecords.length > 0

  return (
    <>
    <h1 className="sr-only">{team.name} Records — All-Time Best Performances</h1>
    <Section className="py-6 md:py-10">
      <Container>
        <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">Records</h2>

        {!hasRecords ? (
          <EmptyState
            className="mt-8 py-16"
            icon={<Award />}
            title="No records available"
            description="Records will appear here as the team plays more matches."
          />
        ) : (
          <div className="mt-5 space-y-8">
            {/* Team Records */}
            {teamRecords.length > 0 && (
              <div>
                <h3 className="mb-3 text-body font-bold uppercase tracking-wider text-text-muted">Team Records</h3>
                <div className="overflow-hidden rounded-xl border border-border bg-surface">
                  <div className="divide-y divide-border-subtle">
                    {teamRecords.map((rec) => (
                      <div key={rec.id} className="flex items-center justify-between gap-4 px-4 py-3">
                        <div>
                          <p className="text-body-sm font-medium text-text-primary">{formatRecordType(rec.record_type)}</p>
                          <p className="text-caption text-text-muted">
                            {rec.season?.label ?? ""}
                            {rec.achieved_on ? ` · ${new Date(rec.achieved_on + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : ""}
                          </p>
                        </div>
                        <span className="text-body font-bold tabular-nums text-text-primary">
                          {rec.value_display ?? rec.value_numeric ?? "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Batting Records */}
            {battingRecords.length > 0 && (
              <div>
                <h3 className="mb-3 text-body font-bold uppercase tracking-wider text-text-muted">Batting Records</h3>
                <div className="overflow-hidden rounded-xl border border-border bg-surface">
                  <div className="divide-y divide-border-subtle">
                    {battingRecords.map((rec) => (
                      <div key={rec.id} className="flex items-center justify-between gap-4 px-4 py-3">
                        <div>
                          <p className="text-body-sm font-medium text-text-primary">{formatRecordType(rec.record_type)}</p>
                          <p className="text-caption text-text-muted">
                            {rec.player?.full_name ?? "Unknown"}
                            {rec.season?.label ? ` · ${rec.season.label}` : ""}
                          </p>
                        </div>
                        <span className="text-body font-bold tabular-nums text-text-primary">
                          {rec.value_display ?? rec.value_numeric ?? "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Bowling Records */}
            {bowlingRecords.length > 0 && (
              <div>
                <h3 className="mb-3 text-body font-bold uppercase tracking-wider text-text-muted">Bowling Records</h3>
                <div className="overflow-hidden rounded-xl border border-border bg-surface">
                  <div className="divide-y divide-border-subtle">
                    {bowlingRecords.map((rec) => (
                      <div key={rec.id} className="flex items-center justify-between gap-4 px-4 py-3">
                        <div>
                          <p className="text-body-sm font-medium text-text-primary">{formatRecordType(rec.record_type)}</p>
                          <p className="text-caption text-text-muted">
                            {rec.player?.full_name ?? "Unknown"}
                            {rec.season?.label ? ` · ${rec.season.label}` : ""}
                          </p>
                        </div>
                        <span className="text-body font-bold tabular-nums text-text-primary">
                          {rec.value_display ?? rec.value_numeric ?? "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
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
          { name: "Records" },
        ])),
      }}
    />
    </>
  )
}
