"use client"

import * as React from "react"
import { Check, ChevronDown } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"

export interface DropdownOption {
  value: string
  label: string
  disabled?: boolean
}

export interface DropdownProps {
  options: DropdownOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
  "aria-label"?: string
}

/** Dropdown / Select — docs/COMPONENT_GUIDELINES.md § 6. Dropdown / Select */
export function Dropdown({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  disabled,
  className,
  id,
  ...rest
}: DropdownProps) {
  const [open, setOpen] = React.useState(false)
  const [highlighted, setHighlighted] = React.useState(-1)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLUListElement>(null)
  const listId = React.useId()

  const selected = options.find((o) => o.value === value)

  React.useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  // Focus the menu once it mounts (a DOM side effect, not state — safe in an effect).
  React.useEffect(() => {
    if (open) menuRef.current?.focus()
  }, [open])

  function openMenu() {
    const idx = options.findIndex((o) => o.value === value)
    setHighlighted(idx >= 0 ? idx : options.findIndex((o) => !o.disabled))
    setOpen(true)
  }

  function selectOption(option: DropdownOption) {
    if (option.disabled) return
    onValueChange?.(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function moveHighlight(step: 1 | -1) {
    setHighlighted((current) => {
      let next = current
      for (let i = 0; i < options.length; i++) {
        next = (next + step + options.length) % options.length
        if (!options[next].disabled) return next
      }
      return current
    })
  }

  function onMenuKeyDown(event: React.KeyboardEvent) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        moveHighlight(1)
        break
      case "ArrowUp":
        event.preventDefault()
        moveHighlight(-1)
        break
      case "Home":
        event.preventDefault()
        setHighlighted(options.findIndex((o) => !o.disabled))
        break
      case "End":
        event.preventDefault()
        for (let i = options.length - 1; i >= 0; i--) {
          if (!options[i].disabled) {
            setHighlighted(i)
            break
          }
        }
        break
      case "Enter":
      case " ":
        event.preventDefault()
        if (options[highlighted]) selectOption(options[highlighted])
        break
      case "Escape":
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
        break
      case "Tab":
        setOpen(false)
        break
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
            event.preventDefault()
            if (!open) openMenu()
          }
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 text-body text-text-primary transition-colors duration-fast ease-default",
          "hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border",
          focusRing
        )}
        {...rest}
      >
        <span className={cn("truncate text-left", !selected && "text-text-muted")}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-text-muted transition-transform duration-fast ease-default",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={menuRef}
          role="listbox"
          id={listId}
          tabIndex={-1}
          aria-activedescendant={highlighted >= 0 ? `${listId}-opt-${highlighted}` : undefined}
          onKeyDown={onMenuKeyDown}
          className="animate-popover-in absolute z-dropdown mt-1.5 max-h-70 w-full min-w-max max-w-80 overflow-auto rounded-lg border border-border bg-surface-elevated py-1 shadow-md outline-none"
        >
          {options.map((option, i) => {
            const isSelected = option.value === value
            return (
              <li
                key={option.value}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onMouseEnter={() => !option.disabled && setHighlighted(i)}
                onClick={() => selectOption(option)}
                className={cn(
                  "mx-1 flex h-9 items-center justify-between gap-2 rounded-sm px-2 text-body text-text-primary",
                  option.disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
                  i === highlighted && !option.disabled && "bg-surface-hover",
                  isSelected && "bg-brand-subtle"
                )}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
