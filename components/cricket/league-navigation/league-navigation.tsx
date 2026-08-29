"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Container } from "@/components/layout/container"

export interface LeagueNavTab {
  /** Unique value used for tab identification */
  value: string
  /** Display label */
  label: string
  /** Whether this tab is disabled */
  disabled?: boolean
}

export interface LeagueNavigationProps {
  /** Available navigation tabs */
  tabs: LeagueNavTab[]
  /** Currently active tab value (controlled) */
  value?: string
  /** Default active tab value (uncontrolled) */
  defaultValue?: string
  /** Called when the active tab changes */
  onValueChange?: (value: string) => void
  /** Whether to render inside a Container for consistent page width */
  contained?: boolean
  /** Tab panel content keyed by tab value */
  children?: React.ReactNode
  className?: string
}

/** Horizontal tab navigation for league sections. Wraps the Tabs primitive with a sticky, scrollable tab bar. */
export function LeagueNavigation({
  tabs,
  value,
  defaultValue,
  onValueChange,
  contained = true,
  children,
  className,
}: LeagueNavigationProps) {
  const resolvedDefault = defaultValue ?? tabs[0]?.value ?? ""

  const list = (
    <TabsList className="gap-0 overflow-x-auto border-b-0 scrollbar-none">
      {tabs.map((tab) => (
        <TabsTrigger key={tab.value} value={tab.value} disabled={tab.disabled}>
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>
  )

  return (
    <Tabs
      value={value}
      defaultValue={resolvedDefault}
      onValueChange={onValueChange}
      className={cn("w-full", className)}
    >
      <div className="sticky top-14 z-[var(--z-sticky)] border-b border-border bg-surface lg:top-16">
        {contained ? <Container>{list}</Container> : list}
      </div>

      {children}
    </Tabs>
  )
}

export { TabsContent as LeagueNavContent }
