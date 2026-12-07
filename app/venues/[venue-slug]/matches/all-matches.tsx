"use client"


import { useMemo, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { SearchX } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import type { VenueMatchRow } from "@/lib/supabase/venue-queries"

type InningsRow = {
  match_id: string
  innings_number: number
  batting_team_id: string
  total_runs: number
  total_wickets: number
  total_overs_display: string | null
  is_super_over?: boolean
}

function formatResult(match: {
  win_by_runs: number | null
  win_by_wickets: number | null
  result_type: string | null
  winner: { short_name: string } | null
}) {
  if (!match.winner) {
    if (match.result_type === "no_result") return "No Result"
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "abandoned") return "Abandoned due to rain"
    return match.result_type ?? ""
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

function formatMatchTime(time: string): string {
  const [h, m] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function MatchCard({
  match,
  innings,
}: {
  match: VenueMatchRow
  innings: InningsRow[]
}) {
  const teamAInnings = innings.find((i) => i.batting_team_id === match.team_a.id && !i.is_super_over)
  const teamBInnings = innings.find((i) => i.batting_team_id === match.team_b.id && !i.is_super_over)
  const result = match.status === "completed" ? formatResult(match) : ""
  const isWinnerA = match.winner?.id === match.team_a.id
  const isWinnerB = match.winner?.id === match.team_b.id

  return (
    <div className={cn(
      "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
      "hover:shadow-md hover:-translate-y-px hover:border-border-hover active:translate-y-0 active:shadow-none"
    )}>
      <div className="flex items-center justify-between">
        <span className="text-caption font-semibold text-text-secondary">
          {match.match_number ?? (match.stage !== 'league' ? match.stage : null) ?? match.format}
        </span>
        {match.match_time && (
          <span className="text-caption font-medium text-text-muted">
            {formatMatchTime(match.match_time)}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <TeamLogo
            name={match.team_a.name}
            shortName={match.team_a.short_name}
            logoUrl={match.team_a.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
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
        <div className="flex items-center gap-2">
          <TeamLogo
            name={match.team_b.name}
            shortName={match.team_b.short_name}
            logoUrl={match.team_b.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-10"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted sm:size-10 sm:text-caption"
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

      {result && (
        <div className="mt-3 border-t border-border-subtle pt-3">
          <p className="text-body-sm font-semibold text-text-primary">{result}</p>
        </div>
      )}
    </div>
  )
}

const PAGE_SIZE = 10

interface AllMatchesSectionProps {
  matches: VenueMatchRow[]
  inningsMap: Record<string, InningsRow[]>
  formats: string[]
  leagues: { id: string; name: string }[]
  seasons: { id: string; label: string }[]
}

export function AllMatchesSection({
  matches: allMatches,
  inningsMap,
  formats,
  leagues,
  seasons,
}: AllMatchesSectionProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [activeFormat, setActiveFormat] = useState(() => searchParams.get("format") ?? "")
  const [activeLeague, setActiveLeague] = useState(() => searchParams.get("league") ?? "")
  const [activeSeason, setActiveSeason] = useState(() => searchParams.get("season") ?? "")
  const [page, setPage] = useState(() => {
    const p = parseInt(searchParams.get("page") ?? "1", 10)
    return Number.isNaN(p) || p < 1 ? 1 : p
  })

  const filteredMatches = useMemo(() => {
    return allMatches.filter((m) => {
      if (activeFormat && m.format !== activeFormat) return false
      if (activeLeague && m.league?.id !== activeLeague) return false
      if (activeSeason && m.season?.id !== activeSeason) return false
      return true
    })
  }, [allMatches, activeFormat, activeLeague, activeSeason])

  const total = filteredMatches.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const matches = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredMatches.slice(start, start + PAGE_SIZE)
  }, [filteredMatches, safePage])

  function syncUrl(next: { format: string; league: string; season: string; page: number }) {
    const params = new URLSearchParams()
    if (next.format) params.set("format", next.format)
    if (next.league) params.set("league", next.league)
    if (next.season) params.set("season", next.season)
    if (next.page > 1) params.set("page", String(next.page))
    const qs = params.toString()
    window.history.replaceState(null, "", `${pathname}${qs ? `?${qs}` : ""}#all-matches`)
  }

  function handleFilter(key: "format" | "league" | "season", value: string) {
    const next = {
      format: key === "format" ? value : activeFormat,
      league: key === "league" ? value : activeLeague,
      season: key === "season" ? value : activeSeason,
      page: 1,
    }
    setActiveFormat(next.format)
    setActiveLeague(next.league)
    setActiveSeason(next.season)
    setPage(1)
    syncUrl(next)
  }

  function handlePage(p: number) {
    setPage(p)
    syncUrl({ format: activeFormat, league: activeLeague, season: activeSeason, page: p })
  }

  function resetFilters() {
    setActiveFormat("")
    setActiveLeague("")
    setActiveSeason("")
    setPage(1)
    syncUrl({ format: "", league: "", season: "", page: 1 })
  }

  const formatOptions = ["All", ...formats]
  const hasFilters = Boolean(activeFormat || activeLeague || activeSeason)

  return (
    <div className="mt-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {formatOptions.map((fmt) => {
            const isActive = fmt === "All" ? !activeFormat : activeFormat === fmt
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => handleFilter("format", fmt === "All" ? "" : fmt)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors",
                  isActive
                    ? "bg-brand text-white"
                    : "bg-surface-hover text-text-secondary hover:text-text-primary"
                )}
              >
                {fmt}
              </button>
            )
          })}
        </div>

        {leagues.length > 1 && (
          <select
            value={activeLeague}
            onChange={(e) => handleFilter("league", e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-caption font-medium text-text-primary outline-none"
          >
            <option value="">All Competitions</option>
            {leagues.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        )}

        {seasons.length > 1 && (
          <select
            value={activeSeason}
            onChange={(e) => handleFilter("season", e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-caption font-medium text-text-primary outline-none"
          >
            <option value="">All Seasons</option>
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <p className="mt-3 text-caption text-text-muted">
        {total} match{total !== 1 ? "es" : ""} found
      </p>

      {matches.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<SearchX />}
          title="No matches found"
          description={hasFilters ? "No matches match the selected filters." : "No matches available yet."}
          primaryAction={
            hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-body-sm font-medium text-brand transition-colors hover:text-brand-hover"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              innings={inningsMap[match.id] ?? []}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => handlePage(safePage - 1)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors",
              safePage <= 1
                ? "cursor-not-allowed text-text-muted"
                : "bg-surface-hover text-text-primary hover:bg-brand hover:text-white"
            )}
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handlePage(p)}
              className={cn(
                "flex size-8 items-center justify-center rounded-lg text-caption font-semibold transition-colors",
                p === safePage
                  ? "bg-brand text-white"
                  : "bg-surface-hover text-text-secondary hover:text-text-primary"
              )}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => handlePage(safePage + 1)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors",
              safePage >= totalPages
                ? "cursor-not-allowed text-text-muted"
                : "bg-surface-hover text-text-primary hover:bg-brand hover:text-white"
            )}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
