"use client"

import { useState } from "react"
import { ChevronDown, Users, Shield } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface Team {
  name: string
  shortName: string
  logoUrl?: string
  players: string[]
}

function TeamXI({ team }: { team: Team }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between gap-2 pb-1"
      >
        <div className="flex items-center gap-2">
          <TeamLogo
            name={team.name}
            shortName={team.shortName}
            logoUrl={team.logoUrl}
            containerClassName="flex size-6 items-center justify-center overflow-hidden rounded-full"
            fallbackClassName="flex size-6 items-center justify-center rounded-full bg-background-secondary text-[8px] font-semibold text-text-muted"
            imgClassName="size-full object-contain"
            imgWidth={24}
            imgHeight={24}
          />
          <span className="text-body-sm font-bold text-text-primary">
            {team.shortName}
          </span>
          <span className="text-caption text-text-muted">
            ({team.players.length})
          </span>
        </div>
        <ChevronDown
          className={cn(
            "size-4 text-text-muted transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="flex flex-col">
          {team.players.map((name, i) => (
            <div
              key={name}
              className="flex items-center gap-2 border-b border-border-subtle py-1.5 last:border-0"
            >
              <span className="w-5 shrink-0 text-center text-caption tabular-nums text-text-muted">
                {i + 1}
              </span>
              <span className="text-body-sm text-text-primary">{name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function PlayingXISection({
  teamA,
  teamB,
}: {
  teamA: Team
  teamB: Team
}) {
  if (teamA.players.length === 0 && teamB.players.length === 0) return null

  return (
    <Card variant="flat" className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Users className="size-4 text-text-muted" />
        <h3 className="text-h4 font-semibold text-text-primary">Playing XI</h3>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TeamXI team={teamA} />
        <TeamXI team={teamB} />
      </div>
    </Card>
  )
}

interface SquadPlayer {
  name: string
  role: string | null
  isCaptain: boolean
  isWicketkeeper: boolean
}

interface SquadTeam {
  name: string
  shortName: string
  logoUrl?: string
  players: SquadPlayer[]
}

function TeamSquad({ team }: { team: SquadTeam }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between gap-2 pb-1"
      >
        <div className="flex items-center gap-2">
          <TeamLogo
            name={team.name}
            shortName={team.shortName}
            logoUrl={team.logoUrl}
            containerClassName="flex size-6 items-center justify-center overflow-hidden rounded-full"
            fallbackClassName="flex size-6 items-center justify-center rounded-full bg-background-secondary text-[8px] font-semibold text-text-muted"
            imgClassName="size-full object-contain"
            imgWidth={24}
            imgHeight={24}
          />
          <span className="text-body-sm font-bold text-text-primary">
            {team.shortName}
          </span>
          <span className="text-caption text-text-muted">
            ({team.players.length})
          </span>
        </div>
        <ChevronDown
          className={cn(
            "size-4 text-text-muted transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="flex flex-col">
          {team.players.map((p, i) => (
            <div
              key={p.name}
              className="flex items-center gap-2 border-b border-border-subtle py-1.5 last:border-0"
            >
              <span className="w-5 shrink-0 text-center text-caption tabular-nums text-text-muted">
                {i + 1}
              </span>
              <span className="flex-1 text-body-sm text-text-primary">
                {p.name}
                {p.isCaptain && <span className="ml-1 text-caption text-brand">(C)</span>}
                {p.isWicketkeeper && <span className="ml-1 text-caption text-brand">(WK)</span>}
              </span>
              {p.role && (
                <span className="shrink-0 text-caption text-text-muted">{p.role}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function TeamSquadSection({
  teamA,
  teamB,
}: {
  teamA: SquadTeam
  teamB: SquadTeam
}) {
  if (teamA.players.length === 0 && teamB.players.length === 0) return null

  return (
    <Card variant="flat" className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Shield className="size-4 text-text-muted" />
        <h3 className="text-h4 font-semibold text-text-primary">Teams</h3>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TeamSquad team={teamA} />
        <TeamSquad team={teamB} />
      </div>
    </Card>
  )
}
