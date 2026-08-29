"use client"

import { cn, focusRing } from "@/lib/utils"

export function CookiePrefsButton() {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent("cookie-preferences", { detail: "open-preferences" })
        )
      }
      className={cn(
        "text-body-sm text-text-secondary transition-colors duration-fast ease-default hover:text-text-primary cursor-pointer",
        focusRing
      )}
    >
      Cookie Preferences
    </button>
  )
}
