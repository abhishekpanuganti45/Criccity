"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type TooltipSide = "top" | "bottom" | "left" | "right"

export interface TooltipProps {
  /** Supplementary info only — essential info should live inline instead. */
  content: React.ReactNode
  side?: TooltipSide
  children: React.ReactElement<{ "aria-describedby"?: string }>
  className?: string
}

const sideStyles: Record<TooltipSide, string> = {
  top: "bottom-full left-1/2 mb-1.5 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-1.5 -translate-x-1/2",
  left: "right-full top-1/2 mr-1.5 -translate-y-1/2",
  right: "left-full top-1/2 ml-1.5 -translate-y-1/2",
}

const arrowStyles: Record<TooltipSide, string> = {
  top: "top-full left-1/2 -translate-x-1/2 border-t-surface-elevated border-x-transparent border-b-transparent",
  bottom: "bottom-full left-1/2 -translate-x-1/2 border-b-surface-elevated border-x-transparent border-t-transparent",
  left: "left-full top-1/2 -translate-y-1/2 border-l-surface-elevated border-y-transparent border-r-transparent",
  right: "right-full top-1/2 -translate-y-1/2 border-r-surface-elevated border-y-transparent border-l-transparent",
}

/** Tooltip — docs/COMPONENT_GUIDELINES.md § 8. Tooltip */
export function Tooltip({ content, side = "top", children, className }: TooltipProps) {
  const [open, setOpen] = React.useState(false)
  const showTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const id = React.useId()

  const show = React.useCallback(() => {
    if (showTimer.current) clearTimeout(showTimer.current)
    showTimer.current = setTimeout(() => setOpen(true), 300)
  }, [])

  const hide = React.useCallback(() => {
    if (showTimer.current) clearTimeout(showTimer.current)
    setOpen(false)
  }, [])

  React.useEffect(() => {
    return () => {
      if (showTimer.current) clearTimeout(showTimer.current)
    }
  }, [])

  const trigger = React.cloneElement(children, {
    "aria-describedby": open ? id : undefined,
  })

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(event: React.KeyboardEvent) => {
        if (event.key === "Escape") hide()
      }}
    >
      {trigger}
      {open && (
        <span
          role="tooltip"
          id={id}
          className={cn(
            "animate-popover-in pointer-events-none absolute z-tooltip w-max max-w-60 rounded-md border border-border bg-surface-elevated px-2 py-1.5 text-caption text-text-primary shadow-md",
            sideStyles[side],
            className
          )}
        >
          {content}
          <span
            className={cn("absolute size-0 border-4", arrowStyles[side])}
            aria-hidden="true"
          />
        </span>
      )}
    </span>
  )
}
