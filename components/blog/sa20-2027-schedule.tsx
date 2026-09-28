"use client"

import * as React from "react"
import { MapPin } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import type { MatchRow } from "@/lib/supabase/league-queries"

const SEC = { id: "sec", name: "Sunrisers Eastern Cape", short_name: "SEC", logo_url: null }
const PC = { id: "pc", name: "Pretoria Capitals", short_name: "PC", logo_url: null }
const PR = { id: "pr", name: "Paarl Royals", short_name: "PR", logo_url: null }
const JSK = { id: "jsk", name: "Joburg Super Kings", short_name: "JSK", logo_url: null }
const DSG = { id: "dsg", name: "Durban Super Giants", short_name: "DSG", logo_url: null }
const MICT = { id: "mict", name: "MI Cape Town", short_name: "MICT", logo_url: null }

const SGP = { name: "St George's Park", city: "Gqeberha" }
const SSP = { name: "SuperSport Park", city: "Centurion" }
const BP = { name: "Boland Park", city: "Paarl" }
const WAN = { name: "The Wanderers Stadium", city: "Johannesburg" }
const KM = { name: "Kingsmead", city: "Durban" }
const NL = { name: "Newlands", city: "Cape Town" }

function m(id: number, num: string, date: string, time: string, a: typeof SEC, b: typeof SEC, v: typeof SGP, stage?: string): MatchRow {
  return {
    id: `sa20-2027-${id}`,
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
  m(1, "Match 1", "2027-01-17", "19:00", SEC, PC, SGP),
  m(2, "Match 2", "2027-01-18", "21:00", PR, JSK, BP),
  m(3, "Match 3", "2027-01-19", "21:00", PC, DSG, SSP),
  m(4, "Match 4", "2027-01-20", "21:00", MICT, JSK, NL),
  m(5, "Match 5", "2027-01-21", "21:00", DSG, SEC, KM),
  m(6, "Match 6", "2027-01-22", "21:00", MICT, PR, NL),
  m(7, "Match 7", "2027-01-23", "16:30", DSG, PC, KM),
  m(8, "Match 8", "2027-01-23", "21:00", JSK, SEC, WAN),
  m(9, "Match 9", "2027-01-24", "19:00", PR, MICT, BP),
  m(10, "Match 10", "2027-01-26", "21:00", PC, SEC, SSP),
  m(11, "Match 11", "2027-01-27", "21:00", DSG, PR, KM),
  m(12, "Match 12", "2027-01-28", "21:00", SEC, JSK, SGP),
  m(13, "Match 13", "2027-01-29", "21:00", PR, PC, BP),
  m(14, "Match 14", "2027-01-30", "16:30", SEC, MICT, SGP),
  m(15, "Match 15", "2027-01-30", "21:00", JSK, DSG, WAN),
  m(16, "Match 16", "2027-01-31", "19:00", PC, PR, SSP),
  m(17, "Match 17", "2027-02-02", "21:00", MICT, DSG, NL),
  m(18, "Match 18", "2027-02-03", "21:00", JSK, PR, WAN),
  m(19, "Match 19", "2027-02-04", "21:00", MICT, SEC, NL),
  m(20, "Match 20", "2027-02-05", "21:00", PC, JSK, SSP),
  m(21, "Match 21", "2027-02-06", "16:30", DSG, MICT, KM),
  m(22, "Match 22", "2027-02-06", "21:00", PR, SEC, BP),
  m(23, "Match 23", "2027-02-07", "19:00", JSK, PC, WAN),
  m(24, "Match 24", "2027-02-09", "21:00", SEC, DSG, SGP),
  m(25, "Match 25", "2027-02-10", "21:00", JSK, MICT, WAN),
  m(26, "Match 26", "2027-02-11", "21:00", PR, DSG, BP),
  m(27, "Match 27", "2027-02-12", "21:00", PC, MICT, SSP),
  m(28, "Match 28", "2027-02-13", "16:30", DSG, JSK, KM),
  m(29, "Match 29", "2027-02-13", "21:00", SEC, PR, SGP),
  m(30, "Match 30", "2027-02-14", "19:00", MICT, PC, NL),
  m(31, "Qualifier 1", "2027-02-16", "21:00", { ...SEC, name: "TBA", short_name: "TBA" }, { ...PC, name: "TBA", short_name: "TBA" }, BP, "Qualifier 1"),
  m(32, "Eliminator", "2027-02-17", "21:00", { ...SEC, name: "TBA", short_name: "TBA" }, { ...PC, name: "TBA", short_name: "TBA" }, WAN, "Eliminator"),
  m(33, "Qualifier 2", "2027-02-19", "21:00", { ...SEC, name: "TBA", short_name: "TBA" }, { ...PC, name: "TBA", short_name: "TBA" }, WAN, "Qualifier 2"),
  m(34, "Final", "2027-02-21", "19:00", { ...SEC, name: "TBA", short_name: "TBA" }, { ...PC, name: "TBA", short_name: "TBA" }, NL, "Final"),
]

function formatDateHeader(dateStr: string): string {
  const d = new Date(dateStr)
  const day = d.getDate()
  const month = d.toLocaleDateString("en-IN", { month: "short" })
  const weekday = d.toLocaleDateString("en-IN", { weekday: "short" })
  return `${weekday}, ${day} ${month} 2027`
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
          {match.match_number ? (String(match.match_number).startsWith("Match") ? match.match_number : `Match ${match.match_number}`) : ((match.stage !== "league" ? match.stage : null) ?? "")}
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
      {match.venue && (
        <div className="mt-1.5 flex min-w-0 items-center gap-1 border-t border-border-subtle pt-1.5 text-xs text-text-secondary">
          <MapPin className="size-3 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="truncate">{match.venue.name}{match.venue.city && !match.venue.name.includes(match.venue.city) ? `, ${match.venue.city}` : ""}</span>
        </div>
      )}
    </div>
  )
}

export function SA20Schedule() {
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
