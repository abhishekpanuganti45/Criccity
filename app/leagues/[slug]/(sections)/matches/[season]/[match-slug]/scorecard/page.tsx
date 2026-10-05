import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { EmptyState } from "@/components/ui/empty-state"
import { getLeagueContext } from "../../../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import {
  getMatchForScorecard,
  getScorecardInnings,
  getBattingEntries,
  getBowlingEntries,
} from "@/lib/supabase/scorecard-queries"
import type {
  ScorecardInnings,
  BattingEntry,
  BowlingEntry,
} from "@/lib/supabase/scorecard-queries"
import {
  ScorecardInningsView,
  type InningsData,
} from "@/components/cricket/match-scorecard"
import { formatDismissalLabel } from "@/lib/cricket-utils"

export const revalidate = 259200

export function generateStaticParams() {
  return []
}

interface PageProps {
  params: Promise<{ slug: string; season: string; "match-slug": string }>
}

function shortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/)
  if (parts.length <= 1) return fullName
  return `${parts[0][0]} ${parts.slice(1).join(" ")}`
}

function formatDismissal(entry: BattingEntry): string {
  if (entry.is_not_out) return "not out"
  if (!entry.dismissal_type) return ""
  const bowler = entry.dismissal_bowler?.full_name ? shortName(entry.dismissal_bowler.full_name) : undefined
  const fielder = entry.dismissal_fielder?.full_name ? shortName(entry.dismissal_fielder.full_name) : undefined
  switch (entry.dismissal_type) {
    case "bowled":
      return bowler ? `b ${bowler}` : "bowled"
    case "caught":
      if (fielder && bowler) {
        return fielder === bowler ? `c & b ${bowler}` : `c ${fielder} b ${bowler}`
      }
      return bowler ? `c ? b ${bowler}` : "caught"
    case "lbw":
      return bowler ? `lbw b ${bowler}` : "lbw"
    case "run_out":
      return fielder ? `run out (${fielder})` : "run out"
    case "stumped":
      return fielder && bowler ? `st ${fielder} b ${bowler}` : "stumped"
    case "hit_wicket":
      return bowler ? `hit wicket b ${bowler}` : "hit wicket"
    case "retired_hurt":
    case "retired_out":
    case "retired_not_out":
    case "obstructing_the_field":
    case "timed_out":
      return formatDismissalLabel(entry.dismissal_type).toLowerCase()
    default:
      return formatDismissalLabel(entry.dismissal_type).toLowerCase()
  }
}

function buildInningsData(
  innings: ScorecardInnings,
  battingEntries: BattingEntry[],
  bowlingEntries: BowlingEntry[],
  teamAId: string,
  teamAShortName: string,
  teamBShortName: string,
): InningsData {
  const battingTeamName = innings.batting_team_id === teamAId ? teamAShortName : teamBShortName
  const bowlingTeamName = innings.batting_team_id === teamAId ? teamBShortName : teamAShortName

  const batters = battingEntries
    .filter((e) => e.innings_id === innings.id)
    .sort((a, b) => a.batting_position - b.batting_position)
    .map((e) => ({
      name: e.player.full_name,
      dismissal: formatDismissal(e),
      runs: e.runs,
      balls: e.balls_faced,
      fours: e.fours,
      sixes: e.sixes,
      strikeRate: e.strike_rate ?? 0,
      isNotOut: e.is_not_out,
    }))

  const bowlers = bowlingEntries
    .filter((e) => e.innings_id === innings.id)
    .map((e) => ({
      name: e.player.full_name,
      overs: parseFloat(e.overs_display ?? "0"),
      maidens: e.maidens,
      runs: e.runs_conceded,
      wickets: e.wickets,
      economy: e.economy ?? 0,
    }))

  const extrasTotal = innings.byes + innings.leg_byes + innings.wides + innings.no_balls
  const parts: string[] = []
  if (innings.byes > 0) parts.push(`b ${innings.byes}`)
  if (innings.leg_byes > 0) parts.push(`lb ${innings.leg_byes}`)
  if (innings.wides > 0) parts.push(`w ${innings.wides}`)
  if (innings.no_balls > 0) parts.push(`nb ${innings.no_balls}`)

  return {
    label: innings.is_super_over ? `super-over-${battingTeamName}` : `innings-${innings.innings_number}`,
    battingTeam: innings.is_super_over ? `${battingTeamName} (Super Over)` : battingTeamName,
    bowlingTeam: bowlingTeamName,
    totalScore: `${innings.total_runs}/${innings.total_wickets}`,
    totalOvers: innings.total_overs_display ?? `${Math.floor(innings.total_balls / 6)}.${innings.total_balls % 6}`,
    batters,
    bowlers,
    extras: {
      total: extrasTotal,
      breakdown: parts.join(", "),
    },
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, season, "match-slug": matchSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "Match not found | CricCity" }

  const match = await getMatchForScorecard(matchSlug)
  if (!match) return { title: `Scorecard | ${ctx.league.name} | CricCity` }

  const title = `${match.team_a.short_name} vs ${match.team_b.short_name} Scorecard — ${ctx.league.name} | CricCity`
  const matchLabel = match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : ((match.stage !== 'league' ? match.stage : null) ?? match.format)
  const description = `Full scorecard of ${match.team_a.short_name} vs ${match.team_b.short_name}, ${matchLabel}, ${ctx.league.name}. Batting, bowling figures and match details.`
  const url = `${SITE_URL}${ctx.basePath}/matches/${season}/${matchSlug}/scorecard`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function ScorecardPage({ params }: PageProps) {
  const { slug, season, "match-slug": matchSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const match = await getMatchForScorecard(matchSlug)

  if (!match) {
    return (
      <EmptyState
        title="Scorecard not found"
        description="This match scorecard could not be found."
      />
    )
  }

  const inningsData = await getScorecardInnings(match.id)
  const inningsIds = inningsData.map((i) => i.id)

  const [battingEntries, bowlingEntries] = await Promise.all([
    getBattingEntries(inningsIds),
    getBowlingEntries(inningsIds),
  ])

  const innings: InningsData[] = inningsData.map((inn) =>
    buildInningsData(
      inn,
      battingEntries,
      bowlingEntries,
      match.team_a.id,
      match.team_a.short_name,
      match.team_b.short_name,
    )
  )

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: ctx.league.name, href: ctx.basePath },
    { name: "Matches", href: `${ctx.basePath}/matches/${season}` },
    { name: `${match.team_a.short_name} vs ${match.team_b.short_name}`, href: `${ctx.basePath}/matches/${season}/${matchSlug}` },
    { name: "Scorecard" },
  ]

  const topScorer = battingEntries.reduce<BattingEntry | null>(
    (best, e) => (!best || e.runs > best.runs ? e : best),
    null
  )
  const topBowler = bowlingEntries.reduce<BowlingEntry | null>(
    (best, e) => (!best || e.wickets > best.wickets || (e.wickets === best.wickets && e.runs_conceded < best.runs_conceded) ? e : best),
    null
  )

  const matchLabel = match.match_number
    ? String(match.match_number).startsWith("Match") ? String(match.match_number) : `Match ${match.match_number}`
    : ((match.stage !== 'league' ? match.stage : null) ?? match.format)

  const resultText = (() => {
    if (!match.winner) {
      if (match.result_type === "tie") return "The match ended in a tie."
      if (match.result_type === "no_result") return "The match ended with no result."
      if (match.result_type === "abandoned") return "The match was abandoned."
      return ""
    }
    if (match.win_by_runs && match.win_by_runs > 0)
      return `${match.winner.name} won the match by ${match.win_by_runs} run${match.win_by_runs !== 1 ? "s" : ""}.`
    if (match.win_by_wickets && match.win_by_wickets > 0)
      return `${match.winner.name} won the match by ${match.win_by_wickets} wicket${match.win_by_wickets !== 1 ? "s" : ""}.`
    return `${match.winner.name} won the match.`
  })()

  const teamAInn = inningsData.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
  const teamBInn = inningsData.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)

  return (
    <>
      <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{match.team_a.name} vs {match.team_b.name} Full Scorecard — {ctx.league.name} {ctx.currentSeason?.label ?? ""}</h1>

      <p className="mt-3 text-body text-text-secondary">
        {`Full scorecard of ${matchLabel}, ${ctx.league.name} ${ctx.currentSeason?.label ?? ""}, played between ${match.team_a.name} and ${match.team_b.name}${match.match_date ? ` on ${new Date(match.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}` : ""}${match.venue?.name ? ` at ${match.venue.name}` : ""}.`}
        {teamAInn && ` ${match.team_a.short_name} scored ${teamAInn.total_runs}/${teamAInn.total_wickets}${teamAInn.total_overs_display ? ` in ${teamAInn.total_overs_display} overs` : ""}.`}
        {teamBInn && ` ${match.team_b.short_name} scored ${teamBInn.total_runs}/${teamBInn.total_wickets}${teamBInn.total_overs_display ? ` in ${teamBInn.total_overs_display} overs` : ""}.`}
        {resultText && ` ${resultText}`}
        {topScorer && ` ${topScorer.player.full_name} was the top scorer with ${topScorer.runs} run${topScorer.runs !== 1 ? "s" : ""} off ${topScorer.balls_faced} ball${topScorer.balls_faced !== 1 ? "s" : ""}.`}
        {topBowler && topBowler.wickets > 0 && ` ${topBowler.player.full_name} was the pick of the bowlers with figures of ${topBowler.wickets}/${topBowler.runs_conceded}.`}
      </p>

      <ScorecardInningsView innings={innings} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)),
        }}
      />
    </>
  )
}
