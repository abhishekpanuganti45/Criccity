"use client"

import * as React from "react"


import {
  CalendarDays,
  MapPin,
} from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import type { MatchRow } from "@/lib/supabase/league-queries"

interface FixturesContentProps {
  matches: MatchRow[]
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

function FixtureCardPremium({ match }: { match: MatchRow }) {
  return (
    <div className={cn(
      "overflow-hidden rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
      "hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none"
    )}>
      {/* Row 1: Match number + time */}
      <div className="flex items-center justify-between">
        <span className="text-caption font-semibold text-text-secondary">
          {match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : ((match.stage !== 'league' ? match.stage : null) ?? match.format ?? "")}
        </span>
        {match.match_time && (
          <span className="text-caption font-medium text-text-muted">
            {formatMatchTime(match.match_time)}
          </span>
        )}
      </div>

      {/* Teams */}
      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <TeamLogo
            name={match.team_a.name}
            shortName={match.team_a.short_name}
            logoUrl={match.team_a.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-caption font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
          <p className="truncate text-body font-medium text-text-primary">
            {match.team_a.name}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <TeamLogo
            name={match.team_b.name}
            shortName={match.team_b.short_name}
            logoUrl={match.team_b.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-caption font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
          <p className="truncate text-body font-medium text-text-primary">
            {match.team_b.name}
          </p>
        </div>
      </div>

      {/* Venue */}
      {match.venue && (
        <div className="mt-3 flex min-w-0 items-center gap-1.5 border-t border-border-subtle pt-3 text-body-sm text-text-secondary">
          <MapPin className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="truncate">{match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}</span>
        </div>
      )}
    </div>
  )
}

function FixtureCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 md:p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-10 rounded-md" />
          <Skeleton className="h-3.5 w-36" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-10 rounded-md" />
          <Skeleton className="h-3.5 w-28 flex-1" />
          <Skeleton className="h-3.5 w-6" />
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-1.5 border-t border-border-subtle pt-3">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-3.5 w-48" />
      </div>
    </div>
  )
}

export function FixturesContent({
  matches,
}: FixturesContentProps) {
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
          title="No fixtures available"
          description="Check back later for upcoming fixtures and schedules."
        />
      ) : (
        <div className="space-y-6">
          {dateGroups.map((group) => (
            <div key={group.date}>
              {/* Sticky date header */}
              <div className="sticky top-[113px] z-[20] -mx-1 bg-background px-1 py-2">
                <h3 className="text-body font-semibold text-text-primary">
                  {group.label}
                </h3>
              </div>

              {/* Match cards: 1 col mobile, 2 col desktop */}
              <div className="mt-1 grid gap-4 lg:grid-cols-2">
                {group.matches.map((match) => (
                  <FixtureCardPremium key={match.id} match={match} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function FixturesLoadingSkeleton() {
  return (
    <div>
      {/* Season selector skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-36 rounded-md" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>

      {/* Date header skeleton */}
      <div className="mt-6 space-y-6">
        {[1, 2].map((g) => (
          <div key={g}>
            <div className="py-2">
              <Skeleton className="h-3.5 w-48" />
              <div className="mt-1.5 h-px bg-border" />
            </div>
            <div className="mt-1 grid gap-4 lg:grid-cols-2">
              {[1, 2, 3].map((i) => (
                <FixtureCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
