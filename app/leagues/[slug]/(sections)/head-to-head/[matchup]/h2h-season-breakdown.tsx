import { cn } from "@/lib/utils"

interface SeasonEntry {
  label: string
  teamAWins: number
  teamBWins: number
  total: number
}

export function H2HSeasonBreakdown({
  seasons,
  teamAShortName,
  teamBShortName,
}: {
  seasons: SeasonEntry[]
  teamAShortName: string
  teamBShortName: string
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[360px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2.5 pr-3 text-caption font-semibold uppercase tracking-wider text-text-muted">
              Season
            </th>
            <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              Matches
            </th>
            <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              {teamAShortName}
            </th>
            <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              {teamBShortName}
            </th>
            <th className="py-2.5 pl-3 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              NR
            </th>
          </tr>
        </thead>
        <tbody>
          {seasons.map((s) => {
            const nr = s.total - s.teamAWins - s.teamBWins
            return (
              <tr
                key={s.label}
                className="border-b border-border-subtle transition-colors hover:bg-surface-hover"
              >
                <td className="py-3 pr-3 text-body-sm font-semibold tabular-nums text-text-primary">
                  {s.label}
                </td>
                <td className="px-3 py-3 text-center text-body-sm tabular-nums text-text-secondary">
                  {s.total}
                </td>
                <td className={cn(
                  "px-3 py-3 text-center text-body-sm tabular-nums font-medium",
                  s.teamAWins > s.teamBWins ? "text-success-text" : "text-text-primary"
                )}>
                  {s.teamAWins}
                </td>
                <td className={cn(
                  "px-3 py-3 text-center text-body-sm tabular-nums font-medium",
                  s.teamBWins > s.teamAWins ? "text-success-text" : "text-text-primary"
                )}>
                  {s.teamBWins}
                </td>
                <td className="py-3 pl-3 text-center text-body-sm tabular-nums text-text-muted">
                  {nr}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
