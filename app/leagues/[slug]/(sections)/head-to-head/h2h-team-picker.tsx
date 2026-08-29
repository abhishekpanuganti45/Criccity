"use client"

import { useRef, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"

interface Team {
  id: string
  name: string
  short_name: string
  logo_url: string | null
  slug: string
}

function TeamDropdown({
  label,
  selected,
  disabledId,
  teams,
  onSelect,
}: {
  label: string
  selected: Team | null
  disabledId: string | null
  teams: Team[]
  onSelect: (team: Team) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    if (open) document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-hover",
          focusRing,
          open && "ring-2 ring-brand"
        )}
      >
        {selected ? (
          <TeamLogo
            name={selected.name}
            shortName={selected.short_name}
            logoUrl={selected.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[9px] font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
        ) : (
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary" />
        )}
        <span className={cn(
          "min-w-0 flex-1 truncate text-body font-medium",
          selected ? "text-text-primary" : "text-text-muted"
        )}>
          {selected ? selected.short_name : label}
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-border bg-surface shadow-lg">
          {teams.map((team) => {
            const disabled = team.id === disabledId
            return (
              <button
                key={team.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  onSelect(team)
                  setOpen(false)
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-body-sm transition-colors",
                  focusRing,
                  disabled
                    ? "cursor-not-allowed opacity-40"
                    : team.id === selected?.id
                      ? "bg-brand-subtle text-brand font-medium"
                      : "text-text-primary hover:bg-surface-hover"
                )}
              >
                <TeamLogo
                  name={team.name}
                  shortName={team.short_name}
                  logoUrl={team.logo_url}
                  containerClassName="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
                  fallbackClassName="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[8px] font-semibold text-text-muted"
                  imgClassName="size-full object-contain p-0.5"
                  imgWidth={24}
                  imgHeight={24}
                />
                <span className="truncate">{team.name}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function H2HTeamPicker({
  teams,
  leagueSlug,
  initialTeamA,
  initialTeamB,
}: {
  teams: Team[]
  leagueSlug: string
  initialTeamA?: Team | null
  initialTeamB?: Team | null
}) {
  const router = useRouter()
  const [teamA, setTeamA] = useState<Team | null>(initialTeamA ?? null)
  const [teamB, setTeamB] = useState<Team | null>(initialTeamB ?? null)

  function navigate(a: Team | null, b: Team | null) {
    if (!a || !b) return
    const [first, second] = a.short_name.toLowerCase() < b.short_name.toLowerCase()
      ? [a, b]
      : [b, a]
    const matchup = `${first.short_name.toLowerCase()}-vs-${second.short_name.toLowerCase()}`
    router.push(`/leagues/${leagueSlug}/head-to-head/${matchup}`)
  }

  function handleSelectA(team: Team) {
    setTeamA(team)
    navigate(team, teamB)
  }

  function handleSelectB(team: Team) {
    setTeamB(team)
    navigate(teamA, team)
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <TeamDropdown
        label="Team 1"
        selected={teamA}
        disabledId={teamB?.id ?? null}
        teams={teams}
        onSelect={handleSelectA}
      />
      <TeamDropdown
        label="Team 2"
        selected={teamB}
        disabledId={teamA?.id ?? null}
        teams={teams}
        onSelect={handleSelectB}
      />
    </div>
  )
}
