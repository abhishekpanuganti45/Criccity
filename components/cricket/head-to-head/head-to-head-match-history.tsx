"use client"

import * as React from "react"
import Link from "next/link"
import { MapPin } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { FilterChips } from "@/components/ui/filter-chips"
import { EmptyState } from "@/components/ui/empty-state"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import type { H2HMatch, H2HInningsRow } from "@/lib/supabase/head-to-head-queries"

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  } catch {
    return dateStr
  }
}

function formatResult(match: H2HMatch): string {
  if (!match.winner) {
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "no_result") return "No result"
    if (match.result_type === "abandoned") return "Abandoned"
    return ""
  }
  if (match.win_by_runs && match.win_by_runs > 0)
    return `${match.winner.short_name} won by ${match.win_by_runs} runs`
  if (match.win_by_wickets && match.win_by_wickets > 0)
    return `${match.winner.short_name} won by ${match.win_by_wickets} wickets`
  return `${match.winner.short_name} won`
}

function formatScore(runs: number, wickets: number, overs: string | null): string {
  const score = `${runs}/${wickets}`
  return overs ? `${score} (${overs})` : score
}

export function HeadToHeadMatchHistory({
  matches,
  innings,
}: {
  matches: H2HMatch[]
  innings: H2HInningsRow[]
}) {
  const [formatFilter, setFormatFilter] = React.useState("all")
  const [yearFilter, setYearFilter] = React.useState("all")

  const formats = React.useMemo(() => {
    const set = new Set(matches.map((m) => m.format))
    return [
      { value: "all", label: "All Formats" },
      ...Array.from(set)
        .sort()
        .map((f) => ({ value: f, label: f })),
    ]
  }, [matches])

  const years = React.useMemo(() => {
    const set = new Set(matches.map((m) => m.match_date.slice(0, 4)))
    return [
      { value: "all", label: "All Years" },
      ...Array.from(set)
        .sort((a, b) => b.localeCompare(a))
        .map((y) => ({ value: y, label: y })),
    ]
  }, [matches])

  const filtered = React.useMemo(() => {
    return matches.filter((m) => {
      if (formatFilter !== "all" && m.format !== formatFilter) return false
      if (yearFilter !== "all" && !m.match_date.startsWith(yearFilter)) return false
      return true
    })
  }, [matches, formatFilter, yearFilter])

  const inningsMap = React.useMemo(() => {
    const map = new Map<string, H2HInningsRow[]>()
    for (const inn of innings) {
      const existing = map.get(inn.match_id)
      if (existing) existing.push(inn)
      else map.set(inn.match_id, [inn])
    }
    return map
  }, [innings])

  return (
    <div className="space-y-4">
      <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
        Match History
      </h2>

      {/* Filters */}
      {(formats.length > 2 || years.length > 2) && (
        <div className="flex flex-wrap gap-3">
          {formats.length > 2 && (
            <FilterChips
              options={formats}
              value={formatFilter}
              onChange={setFormatFilter}
              aria-label="Filter by format"
            />
          )}
          {years.length > 2 && (
            <FilterChips
              options={years.slice(0, 8)}
              value={yearFilter}
              onChange={setYearFilter}
              aria-label="Filter by year"
            />
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No matches found"
          description="No head-to-head matches match the selected filters."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((match) => {
            const matchInnings = inningsMap.get(match.id) ?? []
            const teamAInnings = matchInnings.find(
              (i) => i.batting_team_id === match.team_a.id && !i.is_super_over
            )
            const teamBInnings = matchInnings.find(
              (i) => i.batting_team_id === match.team_b.id && !i.is_super_over
            )
            const result = formatResult(match)
            const isWinnerA = match.winner?.id === match.team_a.id
            const isWinnerB = match.winner?.id === match.team_b.id

            return (
              <div
                key={match.id}
                className="overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:bg-surface-hover"
              >
                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border-subtle bg-background-secondary px-4 py-2.5">
                  <span className="text-caption font-medium text-text-secondary">
                    {formatDate(match.match_date)}
                  </span>
                  {match.league && (
                    <Link
                      href={`/leagues/${match.league.slug}`}
                      className={cn(
                        "text-caption font-medium text-brand hover:underline",
                        focusRing
                      )}
                    >
                      {match.league.short_name ?? match.league.name}
                    </Link>
                  )}
                  {match.season && (
                    <span className="text-caption text-text-muted">
                      {match.season.label}
                    </span>
                  )}
                  <span className="inline-flex items-center rounded bg-background-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                    {match.format}
                  </span>
                  {match.stage && (
                    <span className="text-caption text-text-muted">{match.stage}</span>
                  )}
                </div>

                {/* Scores */}
                <div className="px-4 py-3.5">
                  <div className="flex flex-col gap-2.5">
                    {/* Team A */}
                    <div className="flex items-center gap-3">
                      <TeamLogo
                        name={match.team_a.name}
                        shortName={match.team_a.short_name}
                        logoUrl={match.team_a.logo_url}
                        containerClassName="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
                        fallbackClassName="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[9px] font-semibold text-text-muted"
                        imgClassName="size-full object-contain p-0.5"
                        imgWidth={28}
                        imgHeight={28}
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-body-sm font-medium",
                          isWinnerA ? "font-bold text-text-primary" : "text-text-secondary"
                        )}
                      >
                        {match.team_a.name}
                      </span>
                      {teamAInnings && (
                        <span
                          className={cn(
                            "shrink-0 tabular-nums text-body-sm",
                            isWinnerA ? "font-bold text-text-primary" : "font-medium text-text-secondary"
                          )}
                        >
                          {formatScore(
                            teamAInnings.total_runs,
                            teamAInnings.total_wickets,
                            teamAInnings.total_overs_display
                          )}
                        </span>
                      )}
                    </div>

                    {/* Team B */}
                    <div className="flex items-center gap-3">
                      <TeamLogo
                        name={match.team_b.name}
                        shortName={match.team_b.short_name}
                        logoUrl={match.team_b.logo_url}
                        containerClassName="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
                        fallbackClassName="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[9px] font-semibold text-text-muted"
                        imgClassName="size-full object-contain p-0.5"
                        imgWidth={28}
                        imgHeight={28}
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-body-sm font-medium",
                          isWinnerB ? "font-bold text-text-primary" : "text-text-secondary"
                        )}
                      >
                        {match.team_b.name}
                      </span>
                      {teamBInnings && (
                        <span
                          className={cn(
                            "shrink-0 tabular-nums text-body-sm",
                            isWinnerB ? "font-bold text-text-primary" : "font-medium text-text-secondary"
                          )}
                        >
                          {formatScore(
                            teamBInnings.total_runs,
                            teamBInnings.total_wickets,
                            teamBInnings.total_overs_display
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Result + Venue */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border-subtle pt-3">
                    {result && (
                      <span className="text-body-sm font-semibold text-text-primary">
                        {result}
                      </span>
                    )}
                    {match.venue && (
                      <span className="flex items-center gap-1 text-caption text-text-muted">
                        <MapPin className="size-3" aria-hidden="true" />
                        {match.venue.name}
                        {match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
