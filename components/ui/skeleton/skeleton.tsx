import * as React from "react"
import { cn } from "@/lib/utils"

export type SkeletonVariant = "block" | "text" | "card" | "table-row" | "avatar"

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * "block" (default) is a flat shimmering rectangle sized entirely via
   * `className` — pass any height/width/rounded utility, same as the
   * HeroUI `<Skeleton className="h-10 w-10 rounded-lg" />` pattern.
   * The other variants are convenience shapes for common composite UI.
   */
  variant?: SkeletonVariant
  /** Number of lines for the `text` variant. Defaults to 1. */
  lines?: number
  /** Number of columns for the `table-row` variant. Defaults to 4. */
  columns?: number
}

/** Shared shimmer surface — one animation, reused by every variant below. */
const baseStyles = "animate-skeleton-pulse bg-background-secondary"

function SkeletonBlock({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(baseStyles, "rounded-sm", className)} {...props} />
}

/** Skeleton — docs/COMPONENT_GUIDELINES.md § 3. Skeleton */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = "block", lines = 1, columns = 4, ...props }, ref) => {
    if (variant === "avatar") {
      return (
        <div
          ref={ref}
          className={cn(baseStyles, "size-10 shrink-0 rounded-full", className)}
          {...props}
        />
      )
    }

    if (variant === "card") {
      return (
        <div
          ref={ref}
          className={cn(baseStyles, "h-48 w-full rounded-lg", className)}
          {...props}
        />
      )
    }

    if (variant === "table-row") {
      return (
        <div ref={ref} className={cn("flex min-h-11 items-center gap-3", className)} {...props}>
          {Array.from({ length: columns }).map((_, i) => (
            <SkeletonBlock key={i} className="h-3.5 flex-1" />
          ))}
        </div>
      )
    }

    if (variant === "text") {
      return (
        <div ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
          {Array.from({ length: lines }).map((_, i) => {
            const isLast = i === lines - 1
            const width = lines > 1 && isLast ? "w-4/5" : "w-full"
            return <SkeletonBlock key={i} className={cn("h-3.5", width)} />
          })}
        </div>
      )
    }

    // "block" — a single flat shimmering rectangle; className controls shape/size.
    return <div ref={ref} className={cn(baseStyles, "rounded-md", className)} {...props} />
  }
)
Skeleton.displayName = "Skeleton"
