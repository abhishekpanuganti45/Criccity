import * as React from "react"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface CapEntry {
  rank: number
  playerName: string
  team: string
  matches: number
  value: number
  secondaryValue?: number
  secondaryLabel?: string
}

export interface CapRankingTableProps {
  /** "orange" or "purple" — determines accent color */
  variant: "orange" | "purple"
  /** Table title (e.g. "Orange Cap", "Purple Cap") */
  title: string
  /** Column header for the primary value (e.g. "Runs", "Wickets") */
  valueLabel: string
  /** Entries to display */
  entries: CapEntry[]
  /** Max rows to show (default 5) */
  maxRows?: number
  viewAllLabel?: string
  viewAllHref?: string
  className?: string
}

const variantStyles = {
  orange: {
    accent: "border-l-orange-cap",
    headerBg: "bg-orange-cap-subtle",
    titleColor: "text-orange-cap",
    highlightBg: "bg-orange-cap-subtle",
  },
  purple: {
    accent: "border-l-purple-cap",
    headerBg: "bg-purple-cap-subtle",
    titleColor: "text-purple-cap",
    highlightBg: "bg-purple-cap-subtle",
  },
}

/** Reusable ranking table for Orange Cap and Purple Cap leaderboards. */
export function CapRankingTable({
  variant,
  title,
  valueLabel,
  entries,
  maxRows = 5,
  viewAllLabel = "View full rankings",
  viewAllHref,
  className,
}: CapRankingTableProps) {
  const styles = variantStyles[variant]
  const visible = entries.slice(0, maxRows)

  return (
    <Card variant="flat" className={cn("overflow-hidden border-l-4 p-0", styles.accent, className)}>
      <div className={cn("px-4 py-3", styles.headerBg)}>
        <h3 className={cn("text-h4 font-semibold", styles.titleColor)}>{title}</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[400px] border-collapse text-left" role="table">
          <caption className="sr-only">{title} rankings</caption>
          <thead>
            <tr className="border-b border-border bg-background-secondary">
              <th scope="col" className="w-10 px-3 py-2 text-center text-table-header font-semibold uppercase text-text-muted">#</th>
              <th scope="col" className="px-3 py-2 text-table-header font-semibold uppercase text-text-muted">Player</th>
              <th scope="col" className="px-3 py-2 text-table-header font-semibold uppercase text-text-muted">Team</th>
              <th scope="col" className="px-3 py-2 text-right text-table-header font-semibold uppercase text-text-muted">M</th>
              <th scope="col" className="px-3 py-2 text-right text-table-header font-semibold uppercase text-text-muted">{valueLabel}</th>
              {visible.some((e) => e.secondaryValue !== undefined) && (
                <th scope="col" className="px-3 py-2 text-right text-table-header font-semibold uppercase text-text-muted">
                  {visible[0]?.secondaryLabel ?? ""}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {visible.map((entry) => (
              <tr
                key={entry.rank}
                className={cn(
                  "border-b border-border-subtle transition-colors duration-fast hover:bg-surface-hover",
                  entry.rank === 1 && styles.highlightBg
                )}
              >
                <td className="px-3 py-2.5 text-center text-table-cell font-semibold text-text-primary">{entry.rank}</td>
                <td className="px-3 py-2.5 text-table-cell font-medium text-text-primary">{entry.playerName}</td>
                <td className="px-3 py-2.5 text-table-cell text-text-secondary">{entry.team}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell text-text-secondary">{entry.matches}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-table-cell font-bold text-text-primary">{entry.value}</td>
                {entry.secondaryValue !== undefined && (
                  <td className="px-3 py-2.5 text-right tabular-nums text-table-cell text-text-secondary">{entry.secondaryValue}</td>
                )}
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
