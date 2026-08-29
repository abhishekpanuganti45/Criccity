"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"

export interface Season {
  /** Unique value for this season */
  value: string
  /** Display label (e.g. "2025-26", "Season 18") */
  label: string
}

export interface SeasonSelectorProps {
  /** Available seasons to choose from */
  seasons: Season[]
  /** Currently selected season value */
  value: string
  /** Called when the user selects a different season */
  onChange: (value: string) => void
  /** Accessible label for the select element */
  label?: string
  className?: string
}

/** Dropdown selector for switching between league seasons. */
export function SeasonSelector({
  seasons,
  value,
  onChange,
  label = "Select season",
  className,
}: SeasonSelectorProps) {
  return (
    <div className={cn("relative inline-flex", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className={cn(
          "h-10 appearance-none rounded-md border border-border bg-surface py-2 pl-3 pr-9 text-body font-medium text-text-primary transition-colors duration-fast ease-default",
          "hover:border-border-strong hover:bg-surface-hover",
          focusRing
        )}
      >
        {seasons.map((season) => (
          <option key={season.value} value={season.value}>
            {season.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-text-muted"
        aria-hidden="true"
      />
    </div>
  )
}
