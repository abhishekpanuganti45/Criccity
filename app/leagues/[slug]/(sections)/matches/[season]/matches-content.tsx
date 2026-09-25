"use client"

import * as React from "react"

import Link from "next/link"
import { CalendarDays, MapPin } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import type { MatchRow, InningsRow } from "@/lib/supabase/league-queries"

interface MatchesContentProps {
  matches: MatchRow[]
  innings: InningsRow[]
  basePath: string
}

function formatDateHeader(dateStr: string): string {
  const d = new Date(dateStr)
  const day = d.getDate()
  const month = d.toLocaleDateString("en-IN", { month: "long" })
  const year = d.getFullYear()
  const weekday = d.toLocaleDateString("en-IN", { weekday: "long" })
  return `${day} ${month} ${year}, ${weekday}`
}

function formatMatchTime(time: string): string {
  const [h, m] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function formatMatchResult(match: MatchRow): string {
  if (!match.winner) {
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "no_result") return "No result"
    if (match.result_type === "abandoned") return "Abandoned due to rain"
    return ""
  }
  if (match.win_by_runs && match.win_by_runs > 0) {
    return `${match.winner.short_name} won by ${match.win_by_runs} run${match.win_by_runs !== 1 ? "s" : ""}`
  }
  if (match.win_by_wickets && match.win_by_wickets > 0) {
    return `${match.winner.short_name} won by ${match.win_by_wickets} wicket${match.win_by_wickets !== 1 ? "s" : ""}`
  }
  return `${match.winner.short_name} won`
}

function formatScore(runs: number, wickets: number, overs: string | null): string {
  const score = `${runs}/${wickets}`
  if (overs) return `${score} (${overs})`
  return score
}

function MatchCard({
  match,
  innings,
  basePath,
}: {
  match: MatchRow
  innings: InningsRow[]
  basePath: string
}) {
  const matchInnings = innings.filter((i) => i.match_id === match.id)

  const teamAInnings = matchInnings.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
  const teamBInnings = matchInnings.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)

  const result = formatMatchResult(match)
  const isWinnerA = match.winner?.id === match.team_a.id
  const isWinnerB = match.winner?.id === match.team_b.id

  return (
    <Link
      href={`${basePath}/${match.slug ?? match.id}`}
      className={cn(
        "block overflow-hidden rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
        "hover:shadow-md hover:-translate-y-px hover:border-border-hover active:translate-y-0 active:shadow-none"
      )}
    >
      {/* Row 1: Match number + time */}
      <div className="flex items-center justify-between">
        <span className="text-caption font-semibold text-text-secondary">
          {match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : ((match.stage !== 'league' ? match.stage : null) ?? match.format)}
        </span>
        {match.match_time && (
          <span className="text-caption font-medium text-text-muted">
            {formatMatchTime(match.match_time)}
          </span>
        )}
      </div>

      {/* Teams with scores */}
      <div className="mt-3 flex flex-col gap-2">
        {/* Team A */}
        <div className="flex items-center gap-2">
          <TeamLogo
            name={match.team_a.name}
            shortName={match.team_a.short_name}
            logoUrl={match.team_a.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
          <p className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary sm:text-body">
            {match.team_a.short_name}
          </p>
          {teamAInnings && (
            <p className={cn("shrink-0 text-body-sm tabular-nums sm:text-body", isWinnerA ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
              {formatScore(teamAInnings.total_runs, teamAInnings.total_wickets, teamAInnings.total_overs_display)}
            </p>
          )}
        </div>

        {/* Team B */}
        <div className="flex items-center gap-2">
          <TeamLogo
            name={match.team_b.name}
            shortName={match.team_b.short_name}
            logoUrl={match.team_b.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
          <p className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary sm:text-body">
            {match.team_b.short_name}
          </p>
          {teamBInnings && (
            <p className={cn("shrink-0 text-body-sm tabular-nums sm:text-body", isWinnerB ? "font-bold text-text-primary" : "font-medium text-text-muted")}>
              {formatScore(teamBInnings.total_runs, teamBInnings.total_wickets, teamBInnings.total_overs_display)}
            </p>
          )}
        </div>
      </div>

      {/* Result + Venue */}
      <div className="mt-3 border-t border-border-subtle pt-3">
        {result && (
          <p className="text-body-sm font-semibold text-text-primary">{result}</p>
        )}
        {match.venue && (
          <div className="mt-1.5 flex min-w-0 items-center gap-1.5 text-body-sm text-text-secondary">
            <MapPin className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
            <span className="truncate">{match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}</span>
          </div>
        )}
      </div>
    </Link>
  )
}

function MatchCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 md:p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-5 w-20" />
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
      </div>
      <div className="mt-3 border-t border-border-subtle pt-3">
        <Skeleton className="h-3.5 w-36" />
        <Skeleton className="mt-1.5 h-3.5 w-48" />
      </div>
    </div>
  )
}

export function MatchesContent({ matches, innings, basePath }: MatchesContentProps) {
  const dateGroups = React.useMemo(() => {
    const groups: { date: string; label: string; matches: MatchRow[] }[] = []
    const map = new Map<string, MatchRow[]>()
    for (const match of matches) {
      const key = match.match_date
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(match)
    }
    for (const [date, dateMatches] of map) {
      groups.push({ date, label: formatDateHeader(date), matches: dateMatches })
    }
    return groups
  }, [matches])

  return (
    <div>
      {matches.length === 0 ? (
        <EmptyState
          className="py-16"
          icon={<CalendarDays />}
          title="No matches found"
          description="Check back after matches are played for results and scores."
        />
      ) : (
        <div className="space-y-6">
          {dateGroups.map((group) => (
            <div key={group.date}>
              <div className="sticky top-[113px] z-[20] -mx-1 bg-background px-1 py-2">
                <h3 className="text-body font-semibold text-text-primary">
                  {group.label}
                </h3>
              </div>

              <div className="mt-1 grid gap-4 lg:grid-cols-2">
                {group.matches.map((match) => (
                  <MatchCard key={match.id} match={match} innings={innings} basePath={basePath} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function MatchesLoadingSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2].map((g) => (
        <div key={g}>
          <div className="py-2">
            <Skeleton className="h-3.5 w-48" />
          </div>
          <div className="mt-1 grid gap-4 lg:grid-cols-2">
            {[1, 2, 3].map((i) => (
              <MatchCardSkeleton key={i} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
