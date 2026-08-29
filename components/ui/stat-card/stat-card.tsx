import * as React from "react"
import { ArrowDown, ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface StatCardTrend {
  direction: "up" | "down"
  value: string
}

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  value: string | number
  /** Secondary line below the value, e.g. "2026 season". */
  description?: string
  icon?: React.ReactNode
  trend?: StatCardTrend
  /** Override the value's color, e.g. "text-success-text" for a positive stat. */
  valueClassName?: string
}

/** Stat Card — docs/COMPONENT_GUIDELINES.md § 5. Stat Card */
export const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  ({ label, value, description, icon, trend, valueClassName, className, ...props }, ref) => {
    return (
      <Card ref={ref} variant="flat" className={cn("px-4 py-3.5", className)} {...props}>
        <div className="flex items-center gap-1.5">
          {icon && (
            <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
              {icon}
            </span>
          )}
          <span className="text-stat-label text-text-muted">{label}</span>
        </div>
        <p
          className={cn(
            "mt-1 text-stat-number font-bold tabular-nums text-text-primary",
            valueClassName
          )}
        >
          {value}
        </p>
        {description && (
          <p className="mt-0.5 truncate text-caption text-text-muted">{description}</p>
        )}
        {trend && (
          <p
            className={cn(
              "mt-1 flex items-center gap-0.5 text-caption font-medium",
              trend.direction === "up" ? "text-success-text" : "text-danger-text"
            )}
          >
            {trend.direction === "up" ? (
              <ArrowUp className="size-3" aria-hidden="true" />
            ) : (
              <ArrowDown className="size-3" aria-hidden="true" />
            )}
            {trend.value}
          </p>
        )}
      </Card>
    )
  }
)
StatCard.displayName = "StatCard"
