import * as React from "react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { cn } from "@/lib/utils"

export interface PointsTableTeam {
  name: string
  shortName: string
  logoUrl?: string
}

export interface PointsTableFullRow {
  position: number
  team: PointsTableTeam
  played: number
  won: number
  lost: number
  tied: number
  noResult: number
  netRunRate: string
  points: number
  bonusPoints?: number
}

export interface PointsTableFullProps {
  rows: PointsTableFullRow[]
  qualificationLine?: number
  showBonus?: boolean
  seasonLabel?: string
  completedMatches?: number
  className?: string
}

export function PointsTableFull({
  rows,
  qualificationLine,
  showBonus,
  seasonLabel,
  completedMatches,
  className,
}: PointsTableFullProps) {
  const colCount = 7 + (showBonus ? 1 : 0)
  return (
    <div className={cn("mx-auto max-w-[1100px]", className)}>
      {(seasonLabel || completedMatches !== undefined) && (
        <div className="mb-5">
          {seasonLabel && (
            <h2 className="text-h3 font-bold text-text-primary">{seasonLabel} Points Table</h2>
          )}
          {completedMatches !== undefined && completedMatches > 0 && (
            <p className="mt-1 text-body-sm text-text-muted">
              Updated after Match {completedMatches}
            </p>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-body-sm">
          <caption className="sr-only">Points table standings</caption>
          <thead>
            <tr className="border-b border-border bg-background-secondary text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:text-table-header">
              <th scope="col" className="w-8 py-2.5 text-center sm:w-10 sm:px-3 sm:py-3">#</th>
              <th scope="col" className="py-2.5 pl-2 text-left sm:px-3 sm:py-3">Team</th>
              <th scope="col" className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">P</th>
              <th scope="col" className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">W</th>
              <th scope="col" className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">L</th>
              {showBonus && <th scope="col" className="px-1.5 py-2.5 text-center sm:px-3 sm:py-3">BP</th>}
              <th scope="col" className="px-1.5 py-2.5 text-right sm:px-3 sm:py-3">Pts</th>
              <th scope="col" className="px-1.5 py-2.5 text-right sm:px-3 sm:py-3 sm:pr-4">NRR</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const nrr = parseFloat(row.netRunRate)
              const nrrPositive = !isNaN(nrr) && nrr >= 0
              const isQualCutoff = qualificationLine != null && row.position === qualificationLine

              return (
                <React.Fragment key={row.position}>
                <tr
                  className="border-b border-border-subtle last:border-0"
                >
                  <td className="w-8 py-2.5 text-center text-table-cell font-semibold text-text-muted sm:w-10 sm:px-3 sm:py-3">{row.position}</td>
                  <td className="py-2.5 pl-2 sm:px-3 sm:py-3">
                    <div className="flex items-center gap-2">
                      <TeamLogo
                        name={row.team.name}
                        shortName={row.team.shortName}
                        logoUrl={row.team.logoUrl ?? null}
                        containerClassName="flex shrink-0 items-center justify-center overflow-hidden rounded-full size-6"
                        fallbackClassName="flex shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary font-semibold text-text-muted size-6 text-[8px]"
                        imgWidth={40}
                        imgHeight={40}
                      />
                      <span className="text-body-sm font-medium text-text-primary sm:hidden">{row.team.shortName}</span>
                      <span className="hidden text-body font-medium text-text-primary sm:inline">{row.team.name}</span>
                    </div>
                  </td>
                  <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell text-text-secondary sm:px-3 sm:py-3">{row.played}</td>
                  <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell font-medium text-emerald-600 dark:text-emerald-400 sm:px-3 sm:py-3">{row.won}</td>
                  <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell text-red-500 dark:text-red-400 sm:px-3 sm:py-3">{row.lost}</td>
                  {showBonus && <td className="px-1.5 py-2.5 text-center tabular-nums text-table-cell text-amber-600 dark:text-amber-400 sm:px-3 sm:py-3">{row.bonusPoints ?? 0}</td>}
                  <td className="px-1.5 py-2.5 text-right tabular-nums text-table-cell font-bold text-text-primary sm:px-3 sm:py-3">{row.points}</td>
                  <td className={cn(
                    "px-1.5 py-2.5 text-right tabular-nums text-table-cell font-medium sm:px-3 sm:py-3 sm:pr-4",
                    nrrPositive ? "text-success-text" : "text-danger-text"
                  )}>
                    {row.netRunRate}
                  </td>
                </tr>
                {isQualCutoff && (
                  <tr>
                    <td colSpan={colCount} className="py-0">
                      <div className="border-t-2 border-dashed border-emerald-500" />
                    </td>
                  </tr>
                )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-caption text-text-muted">
        <span><strong className="font-semibold text-text-secondary">P</strong> — Played</span>
        <span><strong className="font-semibold text-emerald-600">W</strong> — Won</span>
        <span><strong className="font-semibold text-red-500">L</strong> — Lost</span>
        {showBonus && <span><strong className="font-semibold text-amber-600">BP</strong> — Bonus Points</span>}
        <span><strong className="font-semibold text-text-secondary">PTS</strong> — Points</span>
        <span><strong className="font-semibold text-text-secondary">NRR</strong> — Net Run Rate</span>
        {qualificationLine != null && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0 w-[14px] border-t-2 border-dashed border-emerald-500" />
            — Top {qualificationLine} qualify for playoffs
          </span>
        )}
      </div>

    </div>
  )
}
