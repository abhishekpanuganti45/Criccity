import * as React from "react"
import { Calendar, MapPin, Clock } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { cn, focusRing } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export interface FixtureTeam {
  name: string
  shortName: string
  logoUrl?: string
}

export interface FixtureCardProps {
  teamA: FixtureTeam
  teamB: FixtureTeam
  date: string
  time?: string
  venue?: string
  matchNumber?: string
  format?: string
  status?: "upcoming" | "live" | "completed" | "delayed"
  href?: string
  className?: string
}

function FixtureTeamLogo({ team, size = "md" }: { team: FixtureTeam; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "size-8" : "size-10"

  return (
    <TeamLogo
      shortName={team.shortName}
      logoUrl={team.logoUrl}
      alt={`${team.shortName} logo`}
      containerClassName={cn("flex shrink-0 items-center justify-center overflow-hidden", dims)}
      fallbackClassName={cn("flex items-center justify-center rounded-md border border-border bg-background-secondary text-caption font-semibold text-text-muted", dims)}
    />
  )
}

export function FixtureCard({
  teamA,
  teamB,
  date,
  time,
  venue,
  matchNumber,
  format,
  href,
  className,
}: FixtureCardProps) {
  const content = (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
        "hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none",
        className
      )}
    >
      {/* Header: format + match number */}
      {(format || matchNumber) && (
        <div className="mb-3 flex items-center gap-1.5 text-caption text-text-muted">
          {format && (
            <span className="rounded-sm bg-background-secondary px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider">
              {format}
            </span>
          )}
          {matchNumber && (
            <span className="text-caption">
              {format ? `· ${matchNumber}` : matchNumber}
            </span>
          )}
        </div>
      )}

      {/* Teams row — centered layout per spec */}
      <div className="flex items-center justify-between gap-3">
        {/* Team A */}
        <div className="flex flex-1 flex-col items-center gap-2 text-center">
          <FixtureTeamLogo team={teamA} />
          <div>
            <span className="block text-body font-medium text-text-primary">{teamA.shortName}</span>
            <span className="hidden text-caption text-text-muted sm:block">{teamA.name}</span>
          </div>
        </div>

        {/* VS divider */}
        <div className="flex flex-col items-center gap-1 px-2">
          <span className="text-body-sm font-medium text-text-muted">vs</span>
        </div>

        {/* Team B */}
        <div className="flex flex-1 flex-col items-center gap-2 text-center">
          <FixtureTeamLogo team={teamB} />
          <div>
            <span className="block text-body font-medium text-text-primary">{teamB.shortName}</span>
            <span className="hidden text-caption text-text-muted sm:block">{teamB.name}</span>
          </div>
        </div>
      </div>

      {/* Date / Time / Venue footer */}
      <div className="mt-4 flex flex-col gap-1.5 border-t border-border-subtle pt-3">
        <div className="flex items-center gap-3 text-body-sm text-text-secondary">
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
            <span>{date}</span>
          </div>
          {time && (
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
              <time>{time}</time>
            </div>
          )}
        </div>
        {venue && (
          <div className="flex min-w-0 items-center gap-1.5 text-caption text-text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{venue}</span>
          </div>
        )}
      </div>
    </div>
  )

  if (href) {
    return <a href={href} className={cn("group block", focusRing)}>{content}</a>
  }
  return content
}

export interface OverviewFixtureCardProps {
  teamA: FixtureTeam
  teamB: FixtureTeam
  matchNumber?: string
  time?: string
  venue?: string
  status?: "upcoming" | "live" | "completed" | "delayed"
  className?: string
}

function formatTime12h(time: string): string {
  const [h, m] = time.split(":")
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? "PM" : "AM"
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function getStatusBadgeVariant(status: string): "primary" | "success" | "warning" | "danger" {
  switch (status) {
    case "live": return "success"
    case "upcoming": return "primary"
    case "delayed": return "warning"
    default: return "primary"
  }
}

function CircularLogo({ team }: { team: FixtureTeam }) {
  if (team.logoUrl) {
    return (
      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={team.logoUrl} alt={`${team.name} logo`} className="size-full object-contain" />
      </div>
    )
  }
  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-caption font-semibold text-text-muted">
      {team.shortName.slice(0, 3)}
    </div>
  )
}

export function OverviewFixtureCard({
  teamA,
  teamB,
  matchNumber,
  time,
  venue,
  status = "upcoming",
  className,
}: OverviewFixtureCardProps) {
  const statusLabel = status === "live" ? "Live" : status === "upcoming" ? "Upcoming" : status === "delayed" ? "Delayed" : "Completed"

  return (
    <div className={cn(
      "rounded-lg border border-border bg-surface p-4 transition-all duration-moderate ease-default md:p-5",
      "hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none",
      className
    )}>
      <div className="flex items-center justify-between">
        <span className="text-caption font-medium text-text-muted">
          {matchNumber ?? ""}
          {time && ` · ${formatTime12h(time)}`}
        </span>
        <Badge variant={getStatusBadgeVariant(status)}>{statusLabel}</Badge>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <CircularLogo team={teamA} />
          <p className="truncate text-body font-medium text-text-primary">{teamA.name}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <CircularLogo team={teamB} />
          <p className="truncate text-body font-medium text-text-primary">{teamB.name}</p>
        </div>
      </div>

      {venue && (
        <div className="mt-3 flex min-w-0 items-center gap-1.5 border-t border-border-subtle pt-3 text-body-sm text-text-secondary">
          <MapPin className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="truncate">{venue}</span>
        </div>
      )}
    </div>
  )
}
