import * as React from "react"
import { cn, focusRing } from "@/lib/utils"

export interface FilterChipOption {
  value: string
  label: string
}

interface FilterChipsBaseProps {
  options: FilterChipOption[]
  className?: string
  "aria-label": string
}

export type FilterChipsProps = FilterChipsBaseProps &
  (
    | { multiple?: false; value: string; onChange: (value: string) => void }
    | { multiple: true; value: string[]; onChange: (value: string[]) => void }
  )

/** Filter Chips — docs/COMPONENT_GUIDELINES.md § 4. Filter Chips */
export function FilterChips({ options, value, onChange, multiple, className, ...rest }: FilterChipsProps) {
  function isSelected(optionValue: string) {
    return multiple ? (value as string[]).includes(optionValue) : value === optionValue
  }

  function toggle(optionValue: string) {
    if (multiple) {
      const current = value as string[]
      const next = current.includes(optionValue)
        ? current.filter((v) => v !== optionValue)
        : [...current, optionValue]
      ;(onChange as (value: string[]) => void)(next)
    } else {
      ;(onChange as (value: string) => void)(optionValue)
    }
  }

  return (
    <div
      role="group"
      className={cn("flex items-center gap-2 overflow-x-auto whitespace-nowrap", className)}
      {...rest}
    >
      {options.map((option) => {
        const selected = isSelected(option.value)
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(option.value)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center rounded-md px-3 text-body-sm font-medium transition-colors duration-fast ease-default",
              selected
                ? "bg-brand text-brand-text"
                : "border border-border bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text-primary",
              focusRing
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
