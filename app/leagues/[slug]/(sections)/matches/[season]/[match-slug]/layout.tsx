import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { BackButton } from "@/components/ui/back-button"
import { MatchDetailTabs } from "./match-detail-tabs"
import { getLeagueContext } from "../../../../_lib/get-league-context"
import { getMatchForScorecard } from "@/lib/supabase/scorecard-queries"
import type { ScorecardMatch } from "@/lib/supabase/scorecard-queries"
import {
  getScorecardInnings,
} from "@/lib/supabase/scorecard-queries"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  })
}

function formatResult(match: ScorecardMatch): string {
  if (!match.winner) {
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "no_result") return "No result"
    if (match.result_type === "abandoned") return "Abandoned"
    return ""
  }
  if (match.win_by_runs && match.win_by_runs > 0)
    return `${match.winner.name} won by ${match.win_by_runs} run${match.win_by_runs !== 1 ? "s" : ""}`
  if (match.win_by_wickets && match.win_by_wickets > 0)
    return `${match.winner.name} won by ${match.win_by_wickets} wicket${match.win_by_wickets !== 1 ? "s" : ""}`
  return `${match.winner.name} won`
}

interface TeamScoreData {
  name: string
  shortName: string
  logoUrl?: string
  score?: string
  overs?: string
  isWinner: boolean
}

function TeamScoreBlock({ team }: { team: TeamScoreData }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-center gap-0.5">
        <TeamLogo
          name={team.name}
          shortName={team.shortName}
          logoUrl={team.logoUrl}
          containerClassName="flex size-10 items-center justify-center overflow-hidden rounded-md border border-border bg-background-secondary md:size-12"
          fallbackClassName="flex size-10 items-center justify-center rounded-md border border-border bg-background-secondary text-body-sm font-semibold text-text-muted md:size-12 md:text-body"
          imgClassName="size-full object-contain p-0.5"
          imgWidth={48}
          imgHeight={48}
          useNextImage
        />
        <span
          className={cn(
            "text-body-sm font-semibold text-text-secondary",
            team.isWinner && "text-text-primary"
          )}
        >
          {team.shortName}
        </span>
      </div>
      {team.score && (
        <div className="flex flex-col items-start">
          <span
            className={cn(
              "text-h4 font-bold tabular-nums text-text-primary sm:text-h3",
              team.isWinner && "text-text-brand"
            )}
          >
            {team.score}
          </span>
          {team.overs && (
            <span className="text-caption tabular-nums text-text-muted">
              ({team.overs} ov)
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default async function MatchDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ slug: string; season: string; "match-slug": string }>
}) {
  const { slug, season, "match-slug": matchSlug } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return <>{children}</>

  const match = await getMatchForScorecard(matchSlug)
  if (!match) return <>{children}</>

  const inningsData = await getScorecardInnings(match.id)

  const matchNumber = match.match_number
    ? String(match.match_number).startsWith("Match")
      ? String(match.match_number)
      : `Match ${match.match_number}`
    : ((match.stage !== 'league' ? match.stage : null) ?? match.format)

  const teamAInnings = inningsData.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
  const teamBInnings = inningsData.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)

  const teamA: TeamScoreData = {
    name: match.team_a.name,
    shortName: match.team_a.short_name,
    logoUrl: match.team_a.logo_url ?? undefined,
    score: teamAInnings ? `${teamAInnings.total_runs}/${teamAInnings.total_wickets}` : undefined,
    overs: teamAInnings?.total_overs_display ?? undefined,
    isWinner: match.winner?.id === match.team_a.id,
  }

  const teamB: TeamScoreData = {
    name: match.team_b.name,
    shortName: match.team_b.short_name,
    logoUrl: match.team_b.logo_url ?? undefined,
    score: teamBInnings ? `${teamBInnings.total_runs}/${teamBInnings.total_wickets}` : undefined,
    overs: teamBInnings?.total_overs_display ?? undefined,
    isWinner: match.winner?.id === match.team_b.id,
  }

  const result = formatResult(match)

  return (
    <Section>
      <Container>
        <BackButton
          label="Back to Matches"
          fallbackHref={`${ctx.basePath}/matches/${season}`}
          className="mb-4"
        />

        <Card variant="flat" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-semibold text-text-secondary">
              {matchNumber}{match.match_date ? ` · ${formatDate(match.match_date)}` : ""}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 md:py-4">
            <TeamScoreBlock team={teamA} />
            <span className="shrink-0 px-2 text-body-sm font-medium text-text-muted sm:px-4">vs</span>
            <TeamScoreBlock team={teamB} />
          </div>

          <div className="rounded-md bg-background-secondary px-3 py-2 text-center">
            <p className="text-body-sm font-medium text-text-primary">{result}</p>
          </div>
        </Card>

        <MatchDetailTabs basePath={`${ctx.basePath}/matches/${season}/${matchSlug}`} />

        <div className="mt-4">
          {children}
        </div>
      </Container>
    </Section>
  )
}
