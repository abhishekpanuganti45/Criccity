"use client"


import { useRouter, usePathname } from "next/navigation"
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

interface AllMatchesSectionProps {
  venueSlug: string
  matches: VenueMatchRow[]
  inningsMap: Record<string, InningsRow[]>
  total: number
  page: number
  totalPages: number
  formats: string[]
  leagues: { id: string; name: string }[]
  seasons: { id: string; label: string }[]
  activeFormat: string
  activeLeague: string
  activeSeason: string
}

export function AllMatchesSection({
  matches,
  inningsMap,
  total,
  page,
  totalPages,
  formats,
  leagues,
  seasons,
  activeFormat,
  activeLeague,
  activeSeason,
}: AllMatchesSectionProps) {
  const router = useRouter()
  const pathname = usePathname()

  function buildUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams()
    const merged = {
      format: activeFormat,
      league: activeLeague,
      season: activeSeason,
      page: String(page),
      ...overrides,
    }
    for (const [k, v] of Object.entries(merged)) {
      if (v && v !== "1" || k !== "page") {
        if (v) params.set(k, v)
      }
    }
    if (params.get("page") === "1") params.delete("page")
    const qs = params.toString()
    return `${pathname}${qs ? `?${qs}` : ""}#all-matches`
  }

  function handleFilter(key: string, value: string) {
    router.push(buildUrl({ [key]: value, page: "1" }), { scroll: false })
  }

  function handlePage(p: number) {
    router.push(buildUrl({ page: String(p) }), { scroll: false })
  }

  function resetFilters() {
    router.push(buildUrl({ format: "", league: "", season: "", page: "1" }), { scroll: false })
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
            disabled={page <= 1}
            onClick={() => handlePage(page - 1)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors",
              page <= 1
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
                p === page
                  ? "bg-brand text-white"
                  : "bg-surface-hover text-text-secondary hover:text-text-primary"
              )}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => handlePage(page + 1)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-caption font-semibold transition-colors",
              page >= totalPages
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
