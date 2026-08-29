import type { TeamRanking } from "@/lib/rankings/types"
import { getCountryFlag } from "@/lib/rankings/country-flags"

interface TeamRankingsTableProps {
  rankings: TeamRanking[]
}

export function TeamRankingsTable({ rankings }: TeamRankingsTableProps) {
  if (rankings.length === 0) {
    return (
      <div className="py-12 text-center text-body text-text-muted">
        No team rankings available
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <table className="w-full border-collapse text-left">
        <thead className="border-b border-border bg-background-secondary">
          <tr>
            <th className="w-10 px-2 py-3 text-center text-table-header font-semibold uppercase tracking-wider text-text-muted sm:w-12 sm:px-3">
              #
            </th>
            <th className="px-2 py-3 text-table-header font-semibold uppercase tracking-wider text-text-muted sm:px-3">
              Team
            </th>
            <th className="hidden px-2 py-3 text-right text-table-header font-semibold uppercase tracking-wider text-text-muted sm:table-cell sm:px-3">
              Mat
            </th>
            <th className="px-2 py-3 text-right text-table-header font-semibold uppercase tracking-wider text-text-muted sm:px-3">
              Rating
            </th>
            <th className="px-2 py-3 text-right text-table-header font-semibold uppercase tracking-wider text-text-muted sm:px-3 sm:pr-4">
              Pts
            </th>
          </tr>
        </thead>
        <tbody>
          {rankings.map((team) => (
            <tr
              key={team.rank}
              className="border-b border-border-subtle last:border-b-0 transition-colors duration-fast hover:bg-surface-hover"
            >
              <td className="w-10 py-3.5 text-center text-table-cell font-semibold text-text-muted sm:w-12">
                {team.rank}
              </td>
              <td className="px-2 py-3.5 sm:px-3">
                <div className="flex items-center gap-2">
                  <span className="text-base leading-none" aria-hidden="true">
                    {getCountryFlag(team.countryCode)}
                  </span>
                  <span className="text-body font-medium text-text-primary">
                    <span className="sm:hidden">{team.shortName}</span>
                    <span className="hidden sm:inline">{team.team}</span>
                  </span>
                </div>
              </td>
              <td className="hidden px-2 py-3.5 text-right tabular-nums text-table-cell text-text-secondary sm:table-cell sm:px-3">
                {team.matches}
              </td>
              <td className="px-2 py-3.5 text-right tabular-nums text-table-cell font-medium text-text-primary sm:px-3">
                {team.rating}
              </td>
              <td className="px-2 py-3.5 text-right tabular-nums text-table-cell font-bold text-text-primary sm:px-3 sm:pr-4">
                {team.points.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
