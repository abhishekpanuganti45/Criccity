import * as React from "react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface StatItem {
  /** Short label (e.g. "Total Runs", "Matches Played") */
  label: string
  /** Primary display value */
  value: string | number
  /** Optional delta indicator (e.g. "+12%", "-3") */
  delta?: string
  /** Whether the delta is positive, negative, or neutral */
  deltaType?: "positive" | "negative" | "neutral"
  /** Optional icon rendered before the label */
  icon?: React.ReactNode
}

export interface LeagueStatsGridProps {
  /** Array of stats to display */
  stats: StatItem[]
  /** Number of columns at desktop size (default 4) */
  columns?: 2 | 3 | 4 | 5 | 6
  className?: string
}

const columnClasses: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-5",
  6: "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
}

const deltaColors: Record<string, string> = {
  positive: "text-text-success",
  negative: "text-text-danger",
  neutral: "text-text-muted",
}

/** Responsive grid of stat cards. Follows docs/COMPONENT_GUIDELINES.md § 5 Stat Card pattern. */
export function LeagueStatsGrid({
  stats,
  columns = 4,
  className,
}: LeagueStatsGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4",
        columnClasses[columns],
        className
      )}
    >
      {stats.map((stat) => (
        <Card key={stat.label} variant="flat" className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            {stat.icon && (
              <span className="shrink-0 text-text-muted" aria-hidden="true">
                {stat.icon}
              </span>
            )}
            <span className="text-label font-normal uppercase tracking-wider text-text-muted">
              {stat.label}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-h2 font-bold text-text-primary">
              {stat.value}
            </span>
            {stat.delta && (
              <span
                className={cn(
                  "text-caption font-medium",
                  deltaColors[stat.deltaType ?? "neutral"]
                )}
              >
                {stat.delta}
              </span>
            )}
          </div>
        </Card>
      ))}
    </div>
  )
}
