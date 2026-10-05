import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Calendar, MapPin, Coins, Trophy, Scale } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import { getLeagueContext } from "../../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import {
  getMatchForScorecard,
  getMatchPlayers,
} from "@/lib/supabase/scorecard-queries"
import { getH2HMatches, getH2HInnings, computeH2HStats } from "@/lib/supabase/head-to-head-queries"
import { Card } from "@/components/ui/card"
import { VenueCard } from "@/components/cricket/venue-card/venue-card"
import { PlayingXISection } from "./playing-xi"
import { TeamCard } from "@/components/cricket/team-card"
import { Users } from "lucide-react"

export const revalidate = 259200

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string; "match-slug": string }> }): Promise<Metadata> {
  const { slug, season, "match-slug": matchSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "Match not found | CricCity" }

  const match = await getMatchForScorecard(matchSlug)
  if (!match) return { title: `Match | ${ctx.league.name} | CricCity` }

  const title = `${match.team_a.short_name} vs ${match.team_b.short_name} — ${ctx.league.name} | CricCity`
  const matchLabel = match.match_number
    ? String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`
    : ((match.stage !== 'league' ? match.stage : null) ?? match.format)
  const description = `Match info for ${match.team_a.short_name} vs ${match.team_b.short_name}, ${matchLabel}, ${ctx.league.name}. Venue, toss, player of the match and more.`
  const url = `${SITE_URL}${ctx.basePath}/matches/${season}/${matchSlug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  })
}

function formatTime(time: string | null): string {
  if (!time) return ""
  const [h, m] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-h4 font-semibold text-text-primary">{children}</h3>
}

function H2HBar({
  teamAName,
  teamBName,
  teamAValue,
  teamBValue,
  teamALogo,
  teamBLogo,
}: {
  teamAName: string
  teamBName: string
  teamAValue: number
  teamBValue: number
  teamALogo?: string | null
  teamBLogo?: string | null
}) {
  const total = teamAValue + teamBValue
  const aPct = total > 0 ? (teamAValue / total) * 100 : 50
  const bPct = total > 0 ? (teamBValue / total) * 100 : 50

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {teamALogo && (
            <img src={teamALogo} alt={`${teamAName} logo`} className="size-5 object-contain" />
          )}
          <span className="text-body-sm font-semibold text-text-primary">{teamAName}</span>
          <span className="text-body-sm font-bold tabular-nums text-brand">{teamAValue}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-body-sm font-bold tabular-nums text-brand">{teamBValue}</span>
          <span className="text-body-sm font-semibold text-text-primary">{teamBName}</span>
          {teamBLogo && (
            <img src={teamBLogo} alt={`${teamBName} logo`} className="size-5 object-contain" />
          )}
        </div>
      </div>
      <div className="flex h-2.5 overflow-hidden rounded-full">
        <div
          className="rounded-l-full bg-brand transition-all"
          style={{ width: `${aPct}%` }}
        />
        <div
          className="rounded-r-full bg-text-muted/30 transition-all"
          style={{ width: `${bPct}%` }}
        />
      </div>
    </div>
  )
}

export default async function MatchInfoPage({ params }: { params: Promise<{ slug: string; season: string; "match-slug": string }> }) {
  const { slug, season, "match-slug": matchSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const match = await getMatchForScorecard(matchSlug)

  if (!match) {
    return (
      <EmptyState
        title="Match not found"
        description="This match could not be found."
      />
    )
  }

  // Get Playing XI from match_players table
  const matchPlayers = await getMatchPlayers(match.id)

  const teamAPlayers = matchPlayers.filter((p) => p.team_id === match.team_a.id)
  const teamBPlayers = matchPlayers.filter((p) => p.team_id === match.team_b.id)

  const teamAXI = teamAPlayers.map((p) => {
    let name = p.player.full_name
    if (p.is_captain) name += " (C)"
    if (p.is_wicketkeeper) name += " (WK)"
    return name
  })
  const teamBXI = teamBPlayers.map((p) => {
    let name = p.player.full_name
    if (p.is_captain) name += " (C)"
    if (p.is_wicketkeeper) name += " (WK)"
    return name
  })

  // Head to Head stats
  const h2hMatches = await getH2HMatches(match.team_a.id, match.team_b.id)
  const h2hMatchIds = h2hMatches.map((m) => m.id)
  const h2hInnings = await getH2HInnings(h2hMatchIds)
  const h2hStats = computeH2HStats(h2hMatches, h2hInnings, match.team_a.id, match.team_b.id)

  // Toss H2H
  let tossWinsA = 0
  let tossWinsB = 0
  for (const m of h2hMatches) {
    if (!m.toss_winner_id) continue
    if (m.toss_winner_id === match.team_a.id) tossWinsA++
    else if (m.toss_winner_id === match.team_b.id) tossWinsB++
  }

  const tossInfo = match.toss_winner
    ? `${match.toss_winner.short_name} won the toss and elected to ${match.toss_decision}`
    : "N/A"

  const time = formatTime(match.match_time)

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{match.team_a.name} vs {match.team_b.name} — {match.match_number ? `Match ${match.match_number}` : (match.stage ?? "")} {ctx.league.name} {ctx.currentSeason?.label ?? ""}</h1>
      <p className="mt-3 text-body text-text-secondary">
        {`Match details for ${match.team_a.name} vs ${match.team_b.name}, ${match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : (match.stage ?? match.format)} of the ${ctx.league.name} ${ctx.currentSeason?.label ?? ""}.`}
        {match.match_date && ` This ${match.format ?? "cricket"} match was played on ${formatDate(match.match_date)}${match.venue?.name ? ` at ${match.venue.name}${match.venue.city ? `, ${match.venue.city}` : ""}` : ""}.`}
        {match.toss_winner && ` ${match.toss_winner.short_name} won the toss and elected to ${match.toss_decision}.`}
        {h2hStats.totalMatches > 1 && ` Going into this match, ${match.team_a.short_name} and ${match.team_b.short_name} had faced each other ${h2hStats.totalMatches} times in their head-to-head record.`}
      </p>
      <div className="flex flex-col gap-6">
        {/* Playing XI */}
        <PlayingXISection
          teamA={{
            name: match.team_a.name,
            shortName: match.team_a.short_name,
            logoUrl: match.team_a.logo_url ?? undefined,
            players: teamAXI,
          }}
          teamB={{
            name: match.team_b.name,
            shortName: match.team_b.short_name,
            logoUrl: match.team_b.logo_url ?? undefined,
            players: teamBXI,
          }}
        />

        {/* Teams */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-text-muted" />
            <h3 className="text-h4 font-semibold text-text-primary">Teams</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TeamCard
              name={match.team_a.name}
              shortName={match.team_a.short_name}
              logoUrl={match.team_a.logo_url ?? undefined}
              href={`/teams/${match.team_a.slug}`}
              compact
            />
            <TeamCard
              name={match.team_b.name}
              shortName={match.team_b.short_name}
              logoUrl={match.team_b.logo_url ?? undefined}
              href={`/teams/${match.team_b.slug}`}
              compact
            />
          </div>
        </div>

        {/* Head to Head */}
        {h2hStats.totalMatches > 0 && (
          <Card variant="flat" className="flex flex-col gap-4">
            <SectionTitle>Head to Head</SectionTitle>
            <div className="text-center">
              <span className="text-caption text-text-muted">
                {h2hStats.totalMatches} match{h2hStats.totalMatches !== 1 ? "es" : ""} played
              </span>
            </div>

            <H2HBar
              teamAName={match.team_a.short_name}
              teamBName={match.team_b.short_name}
              teamAValue={h2hStats.teamAWins}
              teamBValue={h2hStats.teamBWins}
              teamALogo={match.team_a.logo_url}
              teamBLogo={match.team_b.logo_url}
            />

            {h2hStats.noResult > 0 && (
              <p className="text-center text-caption text-text-muted">
                {h2hStats.noResult} no result / tie
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-3">
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  {match.team_a.short_name} Highest
                </span>
                <span className="text-body-sm font-bold tabular-nums text-text-primary">
                  {h2hStats.teamAHighest ?? "-"}
                </span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  {match.team_b.short_name} Highest
                </span>
                <span className="text-body-sm font-bold tabular-nums text-text-primary">
                  {h2hStats.teamBHighest ?? "-"}
                </span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  {match.team_a.short_name} Lowest
                </span>
                <span className="text-body-sm font-bold tabular-nums text-text-primary">
                  {h2hStats.teamALowest ?? "-"}
                </span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  {match.team_b.short_name} Lowest
                </span>
                <span className="text-body-sm font-bold tabular-nums text-text-primary">
                  {h2hStats.teamBLowest ?? "-"}
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* Toss Head to Head */}
        {(tossWinsA + tossWinsB) > 0 && (
          <Card variant="flat" className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Coins className="size-4 text-text-muted" />
              <SectionTitle>Toss Head to Head</SectionTitle>
            </div>

            <H2HBar
              teamAName={match.team_a.short_name}
              teamBName={match.team_b.short_name}
              teamAValue={tossWinsA}
              teamBValue={tossWinsB}
              teamALogo={match.team_a.logo_url}
              teamBLogo={match.team_b.logo_url}
            />

            <div className="rounded-md bg-background-secondary px-3 py-2 text-center">
              <p className="text-body-sm text-text-secondary">
                This match: <span className="font-semibold text-text-primary">{tossInfo}</span>
              </p>
            </div>
          </Card>
        )}

        {/* Match Details */}
        <Card variant="flat" className="flex flex-col gap-0">
          <SectionTitle>Match Details</SectionTitle>
          <div className="mt-3 flex flex-col divide-y divide-border-subtle">
            {[
              { icon: Calendar, label: "Date", value: `${formatDate(match.match_date)}${time ? ` · ${time}` : ""}` },
              { icon: Coins, label: "Toss", value: tossInfo },
              ...(match.stage ? [{ icon: Trophy, label: "Stage", value: match.stage }] : []),
              ...(match.format ? [{ icon: Trophy, label: "Format", value: match.format }] : []),
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                <item.icon className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <span className="min-w-[140px] text-caption font-medium text-text-muted">{item.label}</span>
                  <span className="text-body-sm text-text-primary">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Umpires */}
        {(match.umpire_1 || match.umpire_2 || match.third_umpire || match.referee || match.reserve_umpire) && (
          <Card variant="flat" className="flex flex-col gap-0">
            <div className="flex items-center gap-2">
              <Scale className="size-4 text-text-muted" />
              <SectionTitle>Umpires</SectionTitle>
            </div>
            <div className="mt-3 flex flex-col divide-y divide-border-subtle">
              {[
                { label: "Umpire 1", value: match.umpire_1 },
                { label: "Umpire 2", value: match.umpire_2 },
                { label: "Third Umpire", value: match.third_umpire },
                { label: "Reserve Umpire", value: match.reserve_umpire },
                { label: "Referee", value: match.referee },
              ]
                .filter((item) => item.value)
                .map((item) => (
                  <div key={item.label} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <span className="min-w-[140px] text-caption font-medium text-text-muted">{item.label}</span>
                      <span className="text-body-sm text-text-primary">{item.value}</span>
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        )}

        {/* Venue */}
        {match.venue && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-text-muted" />
              <h3 className="text-h4 font-semibold text-text-primary">Venue</h3>
            </div>
            <VenueCard
              name={match.venue.name}
              city={match.venue.city ?? ""}
              country={match.venue.country ?? undefined}
              capacity={match.venue.capacity ?? undefined}
              imageUrl={match.venue.image_url ?? undefined}
              href={match.venue.slug ? `/venues/${match.venue.slug}` : undefined}
            />
          </div>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: ctx.league.name, href: ctx.basePath },
            { name: "Matches", href: `${ctx.basePath}/matches/${season}` },
            { name: `${match.team_a.short_name} vs ${match.team_b.short_name}` },
          ])),
        }}
      />
    </>
  )
}
