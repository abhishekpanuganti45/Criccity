import * as React from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"

export interface BreadcrumbItem {
  label: string
  href: string
}

export interface LeagueHeaderProps {
  /** Page title */
  title: string
  /** Breadcrumb trail rendered above the title */
  breadcrumbs?: BreadcrumbItem[]
  /** Slot for a SeasonSelector or other control, rendered on the right */
  selectorSlot?: React.ReactNode
  /** Slot for action buttons, rendered on the right below the selector */
  actionsSlot?: React.ReactNode
  className?: string
}

/** Page-level header with breadcrumb, title, and right-side slots. */
export function LeagueHeader({
  title,
  breadcrumbs,
  selectorSlot,
  actionsSlot,
  className,
}: LeagueHeaderProps) {
  return (
    <div className={cn("border-b border-border bg-surface py-6 md:py-8", className)}>
      <Container>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1 text-caption text-text-muted">
              {breadcrumbs.map((crumb, i) => (
                <li key={crumb.href} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="size-3" aria-hidden="true" />}
                  <Link
                    href={crumb.href}
                    className={cn(
                      "transition-colors duration-fast ease-default hover:text-text-primary",
                      focusRing
                    )}
                  >
                    {crumb.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-h1 font-bold tracking-tight text-text-primary">{title}</h1>

          {(selectorSlot || actionsSlot) && (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {selectorSlot}
              {actionsSlot}
            </div>
          )}
        </div>
      </Container>
    </div>
  )
}
