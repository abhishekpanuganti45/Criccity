import * as React from "react"
import { cn } from "@/lib/utils"

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title: string
  description?: string
  /** Main call to action, e.g. a "Clear filters" or "Reset search" button. */
  primaryAction?: React.ReactNode
  /** Secondary, lower-emphasis action shown alongside the primary one. */
  secondaryAction?: React.ReactNode
  /**
   * Whether to render the default card chrome (border + surface + radius).
   * Defaults to true — the state replaces what would've been a list/grid of
   * bordered cards. Set false when already nested inside another bordered
   * surface (a modal, a table cell) to avoid a card-in-a-card look.
   */
  bordered?: boolean
}

/** Empty State — docs/COMPONENT_GUIDELINES.md § 7. Empty State */
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, primaryAction, secondaryAction, bordered = true, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex min-h-0 flex-col items-center justify-center px-6 py-12 text-center",
          bordered && "rounded-lg border border-border bg-surface",
          className
        )}
        {...props}
      >
        {icon && (
          <span className="mb-3 flex size-12 items-center justify-center text-text-muted [&_svg]:size-12" aria-hidden="true">
            {icon}
          </span>
        )}
        <p className="text-h4 font-semibold text-text-primary">{title}</p>
        {description && (
          <p className="mt-2 max-w-sm text-body text-text-secondary">{description}</p>
        )}
        {(primaryAction || secondaryAction) && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {primaryAction}
            {secondaryAction}
          </div>
        )}
      </div>
    )
  }
)
EmptyState.displayName = "EmptyState"
