import Link from "next/link"
import { cn, focusRing } from "@/lib/utils"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"

interface Team {
  id: string
  name: string
  short_name: string
  logo_url: string | null
  slug: string
}

export function H2HMatchupCard({
  teamA,
  teamB,
  totalMatches,
  teamAWins,
  teamBWins,
  leagueSlug,
}: {
  teamA: Team
  teamB: Team
  totalMatches: number
  teamAWins: number
  teamBWins: number
  leagueSlug: string
}) {
  const [first, second] = teamA.short_name.toLowerCase() < teamB.short_name.toLowerCase()
    ? [teamA, teamB, teamAWins, teamBWins]
    : [teamB, teamA, teamBWins, teamAWins]
  const firstWins = teamA.short_name.toLowerCase() < teamB.short_name.toLowerCase() ? teamAWins : teamBWins
  const secondWins = teamA.short_name.toLowerCase() < teamB.short_name.toLowerCase() ? teamBWins : teamAWins
  const matchup = `${first.short_name.toLowerCase()}-vs-${second.short_name.toLowerCase()}`
  const noResult = totalMatches - firstWins - secondWins

  return (
    <Link
      href={`/leagues/${leagueSlug}/head-to-head/${matchup}`}
      className={cn(
        "group flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:bg-surface-hover",
        focusRing
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TeamLogo
            name={first.name}
            shortName={first.short_name}
            logoUrl={first.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[9px] font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
          <span className="text-body-sm font-bold text-text-primary">
            {first.short_name}
          </span>
        </div>

        <span className="text-caption font-semibold text-text-muted">VS</span>

        <div className="flex items-center gap-2">
          <span className="text-body-sm font-bold text-text-primary">
            {second.short_name}
          </span>
          <TeamLogo
            name={second.name}
            shortName={second.short_name}
            logoUrl={second.logo_url}
            containerClassName="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
            fallbackClassName="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[9px] font-semibold text-text-muted"
            imgClassName="size-full object-contain p-0.5"
            imgWidth={32}
            imgHeight={32}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-caption text-text-secondary">
        <span>{totalMatches} matches</span>
        <span className="tabular-nums">
          {firstWins}W – {secondWins}W
          {noResult > 0 && ` – ${noResult}NR`}
        </span>
      </div>

      {/* Win ratio bar */}
      {totalMatches > 0 && (
        <div className="flex h-1.5 overflow-hidden rounded-full bg-background-secondary">
          {firstWins > 0 && (
            <div
              className="bg-brand transition-all"
              style={{ width: `${(firstWins / totalMatches) * 100}%` }}
            />
          )}
          {noResult > 0 && (
            <div
              className="bg-text-muted/30"
              style={{ width: `${(noResult / totalMatches) * 100}%` }}
            />
          )}
          {secondWins > 0 && (
            <div
              className="bg-danger transition-all"
              style={{ width: `${(secondWins / totalMatches) * 100}%` }}
            />
          )}
        </div>
      )}
    </Link>
  )
}
