"use client"

import { useState, useMemo } from "react"
import { Users, X } from "lucide-react"
import { TeamCoverCard } from "@/components/team-cover-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getCountryFlag, getCountryDisplayName } from "@/lib/country-flags"
import type { TeamListItem } from "@/lib/supabase/team-queries"

function CountrySectionHeader({ country }: { country: string }) {
  const flag = getCountryFlag(country)
  const displayName = getCountryDisplayName(country)
  return (
    <div className="flex items-center gap-3">
      {flag && (
        <span className="text-3xl leading-none sm:text-4xl" aria-hidden="true">{flag}</span>
      )}
      <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
        {displayName}
      </h2>
    </div>
  )
}

export function TeamsGrid({
  teams,
  leagues,
}: {
  teams: TeamListItem[]
  leagues: string[]
}) {
  const [league, setLeague] = useState("")

  const filtered = useMemo(() => {
    return teams.filter((t) => {
      if (league && !t.leagues.includes(league)) return false
      return true
    })
  }, [teams, league])

  const grouped = useMemo(() => {
    const groups = new Map<string, TeamListItem[]>()
    for (const team of filtered) {
      const key = team.country ?? "Other"
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(team)
    }
    const sorted = Array.from(groups.entries()).sort(([a], [b]) => {
      if (a === "Other") return 1
      if (b === "Other") return -1
      return a.localeCompare(b)
    })
    return sorted
  }, [filtered])

  const hasFilters = Boolean(league)

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {leagues.length > 1 && (
          <select
            value={league}
            onChange={(e) => setLeague(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-body-sm text-text-primary"
          >
            <option value="">All Leagues</option>
            {leagues.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        )}

        {hasFilters && (
          <button
            onClick={() => setLeague("")}
            className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2.5 text-body-sm text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
          >
            <X className="size-3.5" />
            Clear
          </button>
        )}
      </div>

      <p className="mt-3 text-caption text-text-muted">
        {filtered.length} team{filtered.length !== 1 ? "s" : ""}
        {hasFilters ? " found" : ""}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<Users />}
          title={hasFilters ? "No teams found" : "No teams available"}
          description={hasFilters ? "No teams match the selected league filter." : "Teams will appear here once they're added."}
          primaryAction={
            hasFilters && (
              <button
                onClick={() => setLeague("")}
                className="text-body-sm font-medium text-brand transition-colors hover:text-brand-hover"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="mt-6 space-y-10">
          {grouped.map(([country, countryTeams]) => (
            <section key={country}>
              <CountrySectionHeader country={country} />
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {countryTeams.map((team) => (
                  <TeamCoverCard
                    key={team.id}
                    slug={team.slug}
                    name={team.name}
                    shortName={team.short_name}
                    logoUrl={team.logo_url}
                    city={team.city}
                    country={team.country}
                    leagues={team.leagues}
                    primaryColor={team.primary_color}
                    secondaryColor={team.secondary_color}
                    compact
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
