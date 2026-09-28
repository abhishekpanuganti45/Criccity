"use client"

import * as React from "react"
import { MapPin } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import type { MatchRow } from "@/lib/supabase/league-queries"

const MR = { id: "mr", name: "Melbourne Renegades", short_name: "MR", logo_url: null }
const PS = { id: "ps", name: "Perth Scorchers", short_name: "PS", logo_url: null }
const BH = { id: "bh", name: "Brisbane Heat", short_name: "BH", logo_url: null }
const SS = { id: "ss", name: "Sydney Sixers", short_name: "SS", logo_url: null }
const ST = { id: "st", name: "Sydney Thunder", short_name: "ST", logo_url: null }
const AS = { id: "as", name: "Adelaide Strikers", short_name: "AS", logo_url: null }
const HH = { id: "hh", name: "Hobart Hurricanes", short_name: "HH", logo_url: null }
const MS = { id: "ms", name: "Melbourne Stars", short_name: "MS", logo_url: null }
const TBA_TEAM = { id: "tba", name: "TBA", short_name: "TBA", logo_url: null }

const CHENNAI = { name: "MA Chidambaram Stadium", city: "Chennai" }
const GABBA = { name: "The Gabba", city: "Brisbane" }
const MANUKA = { name: "Manuka Oval", city: "Canberra" }
const NINJA = { name: "Ninja Stadium", city: "Hobart" }
const MCG = { name: "MCG", city: "Melbourne" }
const MARVEL = { name: "Marvel Stadium", city: "Melbourne" }
const SCG = { name: "SCG", city: "Sydney" }
const ENGIE = { name: "ENGIE Stadium", city: "Sydney" }
const OPTUS = { name: "Optus Stadium", city: "Perth" }
const ADELAIDE = { name: "Adelaide Oval", city: "Adelaide" }
const UTAS = { name: "UTAS Stadium", city: "Launceston" }

function m(id: number, num: string, date: string, time: string | null, a: typeof MR, b: typeof MR, v: typeof GABBA, stage?: string): MatchRow {
  return {
    id: `bbl-2027-${id}`,
    slug: null,
    match_number: num,
    stage: stage ?? "league",
    match_date: date,
    match_time: time,
    format: "T20",
    status: "upcoming",
    toss_decision: null,
    win_by_runs: null,
    win_by_wickets: null,
    result_type: null,
    venue: v,
    team_a: a,
    team_b: b,
    winner: null,
    player_of_match: null,
  }
}

const matches: MatchRow[] = [
  m(1, "Match 1", "2026-12-12", "14:40", MR, PS, CHENNAI),
  m(2, "Match 2", "2026-12-15", "18:15", BH, SS, GABBA),
  m(3, "Match 3", "2026-12-16", "19:15", ST, AS, MANUKA),
  m(4, "Match 4", "2026-12-17", "19:15", HH, BH, NINJA),
  m(5, "Match 5", "2026-12-18", "19:15", MS, AS, MCG),
  m(6, "Match 6", "2026-12-19", "19:15", ST, SS, ENGIE),
  m(7, "Match 7", "2026-12-20", "16:15", PS, HH, OPTUS),
  m(8, "Match 8", "2026-12-21", "19:15", MS, BH, MCG),
  m(9, "Match 9", "2026-12-22", "19:15", SS, MR, SCG),
  m(10, "Match 10", "2026-12-23", "18:45", AS, ST, ADELAIDE),
  m(11, "Match 11", "2026-12-24", "19:15", MR, HH, MARVEL),
  m(12, "Match 12", "2026-12-26", "18:05", SS, BH, SCG),
  m(13, "Match 13", "2026-12-26", "18:15", PS, MS, OPTUS),
  m(14, "Match 14", "2026-12-27", "19:15", ST, MR, ENGIE),
  m(15, "Match 15", "2026-12-28", "18:15", BH, AS, GABBA),
  m(16, "Match 16", "2026-12-29", "19:15", HH, MS, NINJA),
  m(17, "Match 17", "2026-12-30", "16:15", PS, ST, OPTUS),
  m(18, "Match 18", "2026-12-31", "18:45", AS, MS, ADELAIDE),
  m(19, "Match 19", "2027-01-01", "16:00", MR, SS, MARVEL),
  m(20, "Match 20", "2027-01-01", "18:15", BH, HH, GABBA),
  m(21, "Match 21", "2027-01-02", "19:15", ST, PS, ENGIE),
  m(22, "Match 22", "2027-01-03", "19:15", SS, AS, MANUKA),
  m(23, "Match 23", "2027-01-04", "18:05", MS, MR, MCG),
  m(24, "Match 24", "2027-01-04", "18:15", PS, BH, OPTUS),
  m(25, "Match 25", "2027-01-05", "19:15", HH, ST, NINJA),
  m(26, "Match 26", "2027-01-06", "18:45", AS, MR, ADELAIDE),
  m(27, "Match 27", "2027-01-07", "19:15", MS, SS, MCG),
  m(28, "Match 28", "2027-01-08", "18:15", BH, PS, GABBA),
  m(29, "Match 29", "2027-01-09", "19:15", HH, AS, UTAS),
  m(30, "Match 30", "2027-01-10", "14:10", SS, PS, SCG),
  m(31, "Match 31", "2027-01-10", "19:15", MR, BH, MARVEL),
  m(32, "Match 32", "2027-01-11", "19:15", ST, MS, MANUKA),
  m(33, "Match 33", "2027-01-12", "18:45", AS, HH, ADELAIDE),
  m(34, "Match 34", "2027-01-13", "16:15", PS, MR, OPTUS),
  m(35, "Match 35", "2027-01-14", "19:15", MS, HH, MCG),
  m(36, "Match 36", "2027-01-15", "19:15", SS, ST, SCG),
  m(37, "Match 37", "2027-01-16", "15:30", AS, PS, ADELAIDE),
  m(38, "Match 38", "2027-01-16", "19:15", MR, MS, MARVEL),
  m(39, "Match 39", "2027-01-17", "13:40", HH, SS, NINJA),
  m(40, "Match 40", "2027-01-17", "18:15", BH, ST, GABBA),
  m(41, "Qualifier", "2027-01-19", null, TBA_TEAM, TBA_TEAM, { name: "TBA", city: null }, "Qualifier"),
  m(42, "Knockout", "2027-01-20", null, TBA_TEAM, TBA_TEAM, { name: "TBA", city: null }, "Knockout"),
  m(43, "Challenger", "2027-01-23", null, TBA_TEAM, TBA_TEAM, { name: "TBA", city: null }, "Challenger"),
  m(44, "Final", "2027-01-26", null, TBA_TEAM, TBA_TEAM, { name: "TBA", city: null }, "Final"),
]

function formatDateHeader(dateStr: string): string {
  const d = new Date(dateStr)
  const day = d.getDate()
  const month = d.toLocaleDateString("en-AU", { month: "short" })
  const weekday = d.toLocaleDateString("en-AU", { weekday: "short" })
  const year = d.getFullYear()
  return `${weekday}, ${day} ${month} ${year}`
}

function formatMatchTime(time: string): string {
  const [h, min] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${min} ${ampm}`
}

function CompactCard({ match }: { match: MatchRow }) {
  return (
    <div className="overflow-hidden rounded-md border border-border bg-surface px-3 py-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-text-secondary">
          {match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : match.match_number) : ((match.stage !== "league" ? match.stage : null) ?? "")}
        </span>
        {match.match_time && (
          <span className="text-xs font-medium text-text-muted">
            {formatMatchTime(match.match_time)}
          </span>
        )}
      </div>
      <div className="mt-1.5 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <TeamLogo
            name={match.team_a.name}
            shortName={match.team_a.short_name}
            logoUrl={match.team_a.logo_url}
            containerClassName="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={24}
            imgHeight={24}
          />
          <p className="truncate text-sm font-medium text-text-primary">{match.team_a.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <TeamLogo
            name={match.team_b.name}
            shortName={match.team_b.short_name}
            logoUrl={match.team_b.logo_url}
            containerClassName="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={24}
            imgHeight={24}
          />
          <p className="truncate text-sm font-medium text-text-primary">{match.team_b.name}</p>
        </div>
      </div>
      {match.venue && match.venue.name !== "TBA" && (
        <div className="mt-1.5 flex min-w-0 items-center gap-1 border-t border-border-subtle pt-1.5 text-xs text-text-secondary">
          <MapPin className="size-3 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="truncate">{match.venue.name}{match.venue.city ? `, ${match.venue.city}` : ""}</span>
        </div>
      )}
    </div>
  )
}

export function BBLSchedule() {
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
  }, [])

  return (
    <div className="not-prose space-y-4">
      {dateGroups.map((group) => (
        <div key={group.date}>
          <h3 className="sticky top-0 z-10 bg-background py-1.5 text-sm font-bold text-text-primary">
            {group.label}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {group.matches.map((match) => (
              <CompactCard key={match.id} match={match} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
