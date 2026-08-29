import type { PlayerRanking } from "@/lib/rankings/types"
import { getCountryFlag } from "@/lib/rankings/country-flags"

interface PlayerRankingsTableProps {
  rankings: PlayerRanking[]
}

export function PlayerRankingsTable({ rankings }: PlayerRankingsTableProps) {
  if (rankings.length === 0) {
    return (
      <div className="py-12 text-center text-body text-text-muted">
        No player rankings available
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
              Player
            </th>
            <th className="px-2 py-3 text-right text-table-header font-semibold uppercase tracking-wider text-text-muted sm:px-3 sm:pr-4">
              Points
            </th>
          </tr>
        </thead>
        <tbody>
          {rankings.map((player, i) => (
            <tr
              key={player.rank}
              className={`border-b border-border-subtle last:border-b-0 transition-colors duration-fast hover:bg-surface-hover${i === 0 ? " bg-brand/5" : ""}`}
            >
              <td className="w-10 py-3.5 text-center text-table-cell font-semibold text-text-muted sm:w-12">
                {player.rank}
              </td>
              <td className="px-2 py-3.5 sm:px-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold leading-snug text-text-primary sm:text-body">
                    {player.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-text-muted">
                    <span className="leading-none" aria-hidden="true">
                      {getCountryFlag(player.countryCode)}
                    </span>
                    <span>{player.country}</span>
                  </div>
                </div>
              </td>
              <td className="px-2 py-3.5 text-right tabular-nums text-[15px] font-bold text-text-primary sm:px-3 sm:pr-4 sm:text-h4">
                {player.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
