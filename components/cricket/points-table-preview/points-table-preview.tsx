import * as React from "react"
import Image from "next/image"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface PointsTableTeam {
  name: string
  shortName: string
  logoUrl?: string
}

export interface PointsTableRow {
  position: number
  team: PointsTableTeam
  played: number
  won: number
  lost: number
  noResult: number
  netRunRate: string
  points: number
  qualified?: boolean
  eliminated?: boolean
}

export interface PointsTablePreviewProps {
  rows: PointsTableRow[]
  /** Max rows to show in the preview (default 4) */
  maxRows?: number
  /** CTA label */
  viewAllLabel?: string
  /** CTA href */
  viewAllHref?: string
  className?: string
}

/** Compact responsive points table preview. Shows top N teams. */
export function PointsTablePreview({
  rows,
  maxRows = 4,
  viewAllLabel = "View full table",
  viewAllHref,
  className,
}: PointsTablePreviewProps) {
  const visibleRows = rows.slice(0, maxRows)

  return (
    <Card variant="flat" className={cn("overflow-hidden p-0", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-left" role="table">
          <caption className="sr-only">Points table preview</caption>
          <thead>
            <tr className="border-b border-border bg-background-secondary">
              <th scope="col" className="w-10 px-3 py-2.5 text-center text-table-header font-semibold uppercase text-text-muted">#</th>
              <th scope="col" className="px-3 py-2.5 text-table-header font-semibold uppercase text-text-muted">Team</th>
              <th scope="col" className="px-3 py-2.5 text-right text-table-header font-semibold uppercase text-text-muted">P</th>
              <th scope="col" className="px-3 py-2.5 text-right text-table-header font-semibold uppercase text-text-muted">W</th>
              <th scope="col" className="px-3 py-2.5 text-right text-table-header font-semibold uppercase text-text-muted">L</th>
              <th scope="col" className="px-3 py-2.5 text-right text-table-header font-semibold uppercase text-text-muted">NRR</th>
              <th scope="col" className="px-3 py-2.5 text-right text-table-header font-semibold uppercase text-text-muted">Pts</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr
                key={row.position}
                className={cn(
                  "border-b border-border-subtle transition-colors duration-fast hover:bg-surface-hover",
                  row.qualified && "border-l-[3px] border-l-success",
                  row.eliminated && "border-l-[3px] border-l-danger"
                )}
              >
                <td className="px-3 py-2.5 text-center text-table-cell font-medium text-text-primary">{row.position}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    {row.team.logoUrl ? (
                      <div className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded border border-border bg-background-secondary">
                        <Image
                          src={row.team.logoUrl}
                          alt={`${row.team.shortName} logo`}
                          width={24}
                          height={24}
                          className="size-full object-contain"
                          unoptimized={row.team.logoUrl.endsWith(".svg")}
                        />
                      </div>
                    ) : (
                      <div className="flex size-6 shrink-0 items-center justify-center rounded border border-border bg-background-secondary text-[10px] font-semibold text-text-muted">
                        {row.team.shortName.slice(0, 2)}
                      </div>
                    )}
                    <span className="hidden text-table-cell font-medium text-text-primary sm:inline">{row.team.name}</span>
                    <span className="text-table-cell font-medium text-text-primary sm:hidden">{row.team.shortName}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell text-text-secondary">{row.played}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell font-medium text-text-success">{row.won}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell text-text-danger">{row.lost}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell text-text-secondary">{row.netRunRate}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell font-bold text-text-primary">{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewAllHref && (
        <div className="border-t border-border px-4 py-3 text-center">
          <a href={viewAllHref} className={cn("text-button-sm font-medium text-brand transition-colors duration-fast hover:text-brand-hover", focusRing)}>
            {viewAllLabel} &rarr;
          </a>
        </div>
      )}
    </Card>
  )
}
