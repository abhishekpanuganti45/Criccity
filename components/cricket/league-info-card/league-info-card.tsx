import * as React from "react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

export interface LeagueInfoCardProps {
  /** Card title */
  title: string
  /** Optional icon rendered beside the title */
  icon?: React.ReactNode
  /** Description text or rich content */
  description?: React.ReactNode
  /** Optional footer content (e.g. a link or metadata) */
  footer?: React.ReactNode
  /** Optional action buttons rendered in the footer area */
  actions?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

/** Informational card with title, icon, description, and optional footer/actions. */
export function LeagueInfoCard({
  title,
  icon,
  description,
  footer,
  actions,
  children,
  className,
}: LeagueInfoCardProps) {
  return (
    <Card variant="flat" className={cn("flex flex-col", className)}>
      <div className="flex items-start gap-3">
        {icon && (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand">
            {icon}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h3 className="text-h4 font-semibold text-text-primary">{title}</h3>
          {description && (
            <div className="text-body-sm text-text-secondary">{description}</div>
          )}
        </div>
      </div>

      {children && <CardContent>{children}</CardContent>}

      {(footer || actions) && (
        <CardFooter>
          {footer && <div className="flex-1 text-caption text-text-muted">{footer}</div>}
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </CardFooter>
      )}
    </Card>
  )
}
