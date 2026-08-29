import { Trophy } from "lucide-react"
import { cn } from "@/lib/utils"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { EmptyState } from "@/components/ui/empty-state"
import type { TrophyCabinetEntry, ChampionshipCount } from "@/lib/supabase/league-history-queries"

function TeamCell({
  team,
}: {
  team: { name: string; short_name: string; logo_url: string | null; slug: string } | null
}) {
  if (!team) {
    return <span className="text-body-sm text-text-muted">—</span>
  }

  return (
    <div className="flex items-center gap-2">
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
      <span className="truncate text-body-sm font-medium text-text-primary">
        {team.short_name}
      </span>
    </div>
  )
}

export function TrophyCabinet({
  entries,
  leaderboard,
}: {
  entries: TrophyCabinetEntry[]
  leaderboard: ChampionshipCount[]
}) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<Trophy />}
        title="No completed seasons"
        description="Championship records will appear here after seasons are completed."
      />
    )
  }

  return (
    <div className="space-y-8">
      {/* Championship Leaderboard */}
      {leaderboard.length > 0 && (
        <div>
          <h3 className="text-h4 font-bold tracking-tight text-text-primary sm:text-h3">
            Championship Leaderboard
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2.5 pr-3 text-caption font-semibold uppercase tracking-wider text-text-muted">
                    Team
                  </th>
                  <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
                    Titles
                  </th>
                  <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
                    Runner-Up
                  </th>
                  <th className="py-2.5 pl-3 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
                    Finals
                  </th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((team, i) => (
                  <tr
                    key={team.teamId}
                    className={cn(
                      "border-b border-border-subtle transition-colors hover:bg-surface-hover",
                      i === 0 && "bg-warning/5"
                    )}
                  >
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 shrink-0 text-center text-caption font-semibold tabular-nums text-text-muted">
                          {i + 1}
                        </span>
                        <TeamLogo
                          name={team.teamName}
                          shortName={team.teamShortName}
                          logoUrl={team.teamLogoUrl}
                          containerClassName="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
                          fallbackClassName="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[9px] font-semibold text-text-muted"
                          imgClassName="size-full object-contain p-0.5"
                          imgWidth={28}
                          imgHeight={28}
                        />
                        <span className="truncate text-body-sm font-medium text-text-primary">
                          {team.teamName}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="text-body-sm font-bold tabular-nums text-text-primary">
                        {team.titles}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="text-body-sm tabular-nums text-text-secondary">
                        {team.runnerUpFinishes}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-center">
                      <span className="text-body-sm tabular-nums text-text-secondary">
                        {team.finalsAppearances}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Season-by-season trophy list */}
      <div>
        <h3 className="text-h4 font-bold tracking-tight text-text-primary sm:text-h3">
          Season Champions
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[360px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2.5 pr-3 text-caption font-semibold uppercase tracking-wider text-text-muted">
                  Season
                </th>
                <th className="px-3 py-2.5 text-caption font-semibold uppercase tracking-wider text-text-muted">
                  Champion
                </th>
                <th className="py-2.5 pl-3 text-caption font-semibold uppercase tracking-wider text-text-muted">
                  Runner-Up
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={entry.seasonLabel}
                  className="border-b border-border-subtle transition-colors hover:bg-surface-hover"
                >
                  <td className="py-3 pr-3">
                    <span className="text-body-sm font-semibold tabular-nums text-text-primary">
                      {entry.seasonLabel}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <TeamCell team={entry.champion} />
                  </td>
                  <td className="py-3 pl-3">
                    <TeamCell team={entry.runnerUp} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
