"use client"

import { useState, useEffect, useCallback } from "react"
import { getConsent, setConsent } from "@/lib/consent"
import { cn, focusRing } from "@/lib/utils"

type View = "hidden" | "banner" | "preferences"

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-normal",
        checked ? "bg-brand" : "bg-border-strong",
        focusRing
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-3.5 rounded-full bg-white shadow-xs transition-transform duration-normal",
          checked ? "translate-x-[18px]" : "translate-x-[3px]"
        )}
      />
    </button>
  )
}

export function CookieConsent() {
  const [view, setView] = useState<View>("hidden")
  const [analytics, setAnalytics] = useState(false)
  const [advertising, setAdvertising] = useState(false)

  useEffect(() => {
    const existing = getConsent()
    if (existing) {
      setAnalytics(existing.analytics)
      setAdvertising(existing.advertising)
      setView("hidden")
    } else {
      const timer = setTimeout(() => setView("banner"), 800)
      return () => clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      if ((e as CustomEvent).detail === "open-preferences") {
        const existing = getConsent()
        if (existing) {
          setAnalytics(existing.analytics)
          setAdvertising(existing.advertising)
        }
        setView("preferences")
      }
    }
    window.addEventListener("cookie-preferences", handler)
    return () => window.removeEventListener("cookie-preferences", handler)
  }, [])

  const accept = useCallback(() => {
    setConsent({ analytics: true, advertising: true })
    setView("hidden")
  }, [])

  const reject = useCallback(() => {
    setConsent({ analytics: false, advertising: false })
    setView("hidden")
  }, [])

  const savePreferences = useCallback(() => {
    setConsent({ analytics, advertising })
    setView("hidden")
  }, [analytics, advertising])

  if (view === "hidden") return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[9998] flex justify-center p-3 sm:p-4"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface-elevated shadow-lg">
        {view === "banner" && (
          <div className="p-4">
            <p className="text-body-sm text-text-primary">
              We use cookies to improve your experience and analyze site traffic.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={accept}
                className={cn(
                  "rounded-lg bg-brand px-3.5 py-1.5 text-button font-medium text-brand-text transition-colors duration-fast hover:bg-brand-hover",
                  focusRing
                )}
              >
                Accept
              </button>
              <button
                onClick={reject}
                className={cn(
                  "rounded-lg border border-border px-3.5 py-1.5 text-button font-medium text-text-primary transition-colors duration-fast hover:bg-surface-hover",
                  focusRing
                )}
              >
                Reject
              </button>
              <button
                onClick={() => setView("preferences")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-button font-medium text-text-secondary transition-colors duration-fast hover:text-text-primary hover:bg-surface-hover",
                  focusRing
                )}
              >
                Manage
              </button>
            </div>
          </div>
        )}

        {view === "preferences" && (
          <div className="p-4">
            <h3 className="text-h5 font-semibold text-text-primary">Cookie Preferences</h3>

            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-sm font-medium text-text-primary">Necessary</p>
                  <p className="text-caption text-text-muted">Required for the site to function</p>
                </div>
                <span className="text-caption font-medium text-text-muted">Always on</span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label htmlFor="toggle-analytics" className="text-body-sm font-medium text-text-primary cursor-pointer">Analytics</label>
                  <p className="text-caption text-text-muted">Helps us understand how you use the site</p>
                </div>
                <Toggle id="toggle-analytics" checked={analytics} onChange={setAnalytics} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label htmlFor="toggle-advertising" className="text-body-sm font-medium text-text-primary cursor-pointer">Advertising</label>
                  <p className="text-caption text-text-muted">Enables personalized ads</p>
                </div>
                <Toggle id="toggle-advertising" checked={advertising} onChange={setAdvertising} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={savePreferences}
                className={cn(
                  "rounded-lg bg-brand px-3.5 py-1.5 text-button font-medium text-brand-text transition-colors duration-fast hover:bg-brand-hover",
                  focusRing
                )}
              >
                Save
              </button>
              <button
                onClick={() => {
                  const existing = getConsent()
                  if (existing) {
                    setView("hidden")
                  } else {
                    setView("banner")
                  }
                }}
                className={cn(
                  "rounded-lg border border-border px-3.5 py-1.5 text-button font-medium text-text-primary transition-colors duration-fast hover:bg-surface-hover",
                  focusRing
                )}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
