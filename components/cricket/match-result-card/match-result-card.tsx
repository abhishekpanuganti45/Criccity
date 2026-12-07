import * as React from "react"
import Image from "next/image"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface MatchTeam {
  name: string
  shortName: string
  logoUrl?: string
  score?: string
  overs?: string
}

export interface MatchResultCardProps {
  teamA: MatchTeam
  teamB: MatchTeam
  result?: string
  date: string
  venue?: string
  format?: string
  href?: string
  className?: string
}

function TeamRow({ team }: { team: MatchTeam }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <div className="flex items-center gap-3">
        {team.logoUrl ? (
          <div className="flex size-8 items-center justify-center overflow-hidden rounded-md border border-border bg-background-secondary">
            <Image
              src={team.logoUrl}
              alt={`${team.shortName} logo`}
              width={32}
              height={32}
              className="size-full object-contain p-0.5"
              unoptimized={team.logoUrl.endsWith(".svg")}
            />
          </div>
        ) : (
          <div className="flex size-8 items-center justify-center rounded-md border border-border bg-background-secondary text-caption font-semibold text-text-muted">
            {team.shortName.slice(0, 3)}
          </div>
        )}
        <span className="text-body font-medium text-text-primary">{team.shortName}</span>
      </div>
      {team.score && (
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="text-h4 font-bold text-text-primary">{team.score}</span>
          {team.overs && <span className="text-caption text-text-muted">({team.overs})</span>}
        </div>
      )}
    </div>
  )
}

/** Card showing a completed or in-progress match result with scores. */
export function MatchResultCard({
  teamA,
  teamB,
  result,
  date,
  venue,
  format,
  href,
  className,
}: MatchResultCardProps) {
  const content = (
    <Card variant="interactive" className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2 text-caption text-text-muted">
        {format && <span>{format}</span>}
        {format && date && <span aria-hidden="true">&middot;</span>}
        <span>{date}</span>
      </div>

      <div className="flex flex-col divide-y divide-border-subtle">
        <TeamRow team={teamA} />
        <TeamRow team={teamB} />
      </div>

      {result && (
        <p className="text-body-sm font-medium text-text-secondary">{result}</p>
      )}

      {venue && (
        <p className="truncate text-caption text-text-muted">{venue}</p>
      )}
    </Card>
  )

  if (href) {
    return <a href={href} className={cn("group block", focusRing)}>{content}</a>
  }
  return content
}
