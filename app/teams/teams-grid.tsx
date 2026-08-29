"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { Users, X } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { getCountryFlag, getCountryDisplayName } from "@/lib/country-flags"
import type { TeamListItem } from "@/lib/supabase/team-queries"

function TeamListing({ team }: { team: TeamListItem }) {
  return (
    <Link
      href={`/teams/${team.slug}`}
      className={cn("group block h-full", focusRing)}
    >
      <Card variant="interactive" className="flex h-full items-center gap-3 p-2.5 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0">
        {team.logo_url ? (
          <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md sm:size-auto sm:aspect-video sm:rounded-none">
            <Image
              src={team.logo_url}
              alt={team.name}
              fill
              className="object-contain p-4 transition-transform duration-moderate ease-default group-hover:scale-[1.02] sm:p-6"
            />
          </div>
        ) : (
          <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary sm:size-auto sm:aspect-video sm:rounded-none">
            <Users className="size-6 text-text-muted sm:size-8" aria-hidden="true" />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:gap-1 sm:p-4">
          <h3 className="text-body font-semibold text-text-primary line-clamp-1 sm:text-h4 sm:line-clamp-none">
            {team.name}
          </h3>
          <p className="text-caption text-text-muted">{team.short_name}</p>
        </div>
      </Card>
    </Link>
  )
}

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
                  <TeamListing key={team.id} team={team} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
