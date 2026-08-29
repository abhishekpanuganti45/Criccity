import * as React from "react"
import { cn } from "@/lib/utils"

export type BadgeVariant =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "orange-cap"
  | "purple-cap"

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

/** Badge variants — docs/COMPONENT_GUIDELINES.md § 4. Badge */
const variantStyles: Record<BadgeVariant, string> = {
  primary: "bg-brand text-brand-text",
  success: "bg-success-subtle text-success-text",
  warning: "bg-warning-subtle text-warning-text",
  danger: "bg-danger-subtle text-danger-text",
  "orange-cap": "bg-orange-cap-subtle text-orange-cap",
  "purple-cap": "bg-purple-cap-subtle text-purple-cap",
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "primary", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex h-5 items-center rounded-sm px-2 py-0.5 text-badge font-medium normal-case",
          variantStyles[variant],
          className
        )}
        {...props}
      />
    )
  }
)
Badge.displayName = "Badge"
