import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Shared focus-visible ring for interactive primitives — implements
 * docs/DESIGN_SYSTEM.md § 5 `--ring-offset` (2px background offset,
 * 2px brand ring) via Tailwind's ring utilities.
 */
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

