"use client"

import * as React from "react"
import { cn, focusRing } from "@/lib/utils"

interface TabsContextValue {
  value: string
  setValue: (value: string) => void
  idBase: string
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function useTabsContext(component: string) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error(`<${component}> must be used within <Tabs>`)
  return ctx
}

export interface TabsProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  className?: string
  children: React.ReactNode
}

/** Tabs root — docs/COMPONENT_GUIDELINES.md § 2. Tabs */
export function Tabs({ value, defaultValue, onValueChange, className, children }: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "")
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue
  const idBase = React.useId()

  const setValue = React.useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next)
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  const contextValue = React.useMemo(
    () => ({ value: currentValue, setValue, idBase }),
    [currentValue, setValue, idBase]
  )

  return (
    <TabsContext.Provider value={contextValue}>
      <div className={cn("flex flex-col", className)}>{children}</div>
    </TabsContext.Provider>
  )
}

export type TabsListProps = React.HTMLAttributes<HTMLDivElement>

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="tablist"
      aria-orientation="horizontal"
      className={cn("flex items-center gap-1 overflow-x-auto border-b border-border", className)}
      {...props}
    />
  )
)
TabsList.displayName = "TabsList"

export interface TabsTriggerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string
}

/** Keyboard interaction per docs: ←/→ move between tabs, Home/End jump to first/last. */
function focusAdjacentTab(current: HTMLButtonElement, key: string) {
  const list = current.closest('[role="tablist"]')
  if (!list) return

  const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]')).filter(
    (tab) => !tab.disabled
  )
  const currentIndex = tabs.indexOf(current)
  if (currentIndex === -1) return

  let nextIndex: number
  switch (key) {
    case "ArrowRight":
      nextIndex = (currentIndex + 1) % tabs.length
      break
    case "ArrowLeft":
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
      break
    case "Home":
      nextIndex = 0
      break
    case "End":
      nextIndex = tabs.length - 1
      break
    default:
      return
  }

  const next = tabs[nextIndex]
  next.focus()
  next.click()
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ value, className, disabled, children, onClick, onKeyDown, ...props }, ref) => {
    const ctx = useTabsContext("TabsTrigger")
    const isActive = ctx.value === value
    const tabId = `${ctx.idBase}-tab-${value}`
    const panelId = `${ctx.idBase}-panel-${value}`

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={tabId}
        aria-selected={isActive}
        aria-controls={panelId}
        tabIndex={isActive ? 0 : -1}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!disabled) ctx.setValue(value)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
            event.preventDefault()
            focusAdjacentTab(event.currentTarget, event.key)
          }
        }}
        className={cn(
          "relative flex h-10 shrink-0 items-center whitespace-nowrap px-3 text-nav font-medium text-text-secondary transition-colors duration-fast ease-default",
          "hover:text-text-primary",
          "disabled:pointer-events-none disabled:opacity-40",
          "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand after:opacity-0 after:transition-opacity after:duration-moderate after:ease-default",
          isActive && "text-brand after:opacity-100",
          focusRing,
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
TabsTrigger.displayName = "TabsTrigger"

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, className, children, ...props }, ref) => {
    const ctx = useTabsContext("TabsContent")
    const isActive = ctx.value === value
    const tabId = `${ctx.idBase}-tab-${value}`
    const panelId = `${ctx.idBase}-panel-${value}`

    if (!isActive) return null

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId}
        tabIndex={0}
        className={cn("mt-4", focusRing, className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
TabsContent.displayName = "TabsContent"
