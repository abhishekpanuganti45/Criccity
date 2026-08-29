import * as React from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
}

function Separator() {
  return (
    <ChevronRight
      className="mx-2 size-3 shrink-0 text-text-muted"
      aria-hidden="true"
    />
  )
}

function Crumb({ item, isCurrent }: { item: BreadcrumbItem; isCurrent: boolean }) {
  if (isCurrent || !item.href) {
    return (
      <span
        aria-current={isCurrent ? "page" : undefined}
        className={cn("truncate", isCurrent ? "text-text-primary" : "text-text-muted")}
      >
        {item.label}
      </span>
    )
  }
  return (
    <Link
      href={item.href}
      className={cn(
        "truncate text-text-muted transition-colors duration-fast ease-default hover:text-brand",
        focusRing,
        "rounded-sm"
      )}
    >
      {item.label}
    </Link>
  )
}

/** Breadcrumb — docs/COMPONENT_GUIDELINES.md § 2. Breadcrumb */
export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ items, className, ...props }, ref) => {
    if (items.length === 0) return null

    const last = items.length - 1
    const isTruncated = items.length > 2

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn("min-w-0 text-caption", className)}
        {...props}
      >
        {/* Full trail — sm and up */}
        <ol className="hidden min-w-0 items-center sm:flex">
          {items.map((item, i) => (
            <li key={`${item.label}-${i}`} className="flex min-w-0 items-center last:min-w-0 last:flex-1">
              <Crumb item={item} isCurrent={i === last} />
              {i < last && <Separator />}
            </li>
          ))}
        </ol>

        {/* Truncated trail — mobile only */}
        <ol className="flex min-w-0 items-center sm:hidden">
          {isTruncated ? (
            <>
              <li className="flex items-center text-text-muted" aria-hidden="true">
                <span>…</span>
                <Separator />
              </li>
              <li className="flex items-center">
                <Crumb item={items[last - 1]} isCurrent={false} />
                <Separator />
              </li>
            </>
          ) : (
            items.slice(0, last).map((item, i) => (
              <li key={`${item.label}-${i}`} className="flex items-center">
                <Crumb item={item} isCurrent={false} />
                <Separator />
              </li>
            ))
          )}
          <li className="min-w-0 flex-1">
            <Crumb item={items[last]} isCurrent />
          </li>
        </ol>
      </nav>
    )
  }
)
Breadcrumb.displayName = "Breadcrumb"
