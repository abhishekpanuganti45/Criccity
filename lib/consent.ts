export type ConsentCategory = "necessary" | "analytics" | "advertising"

export interface ConsentState {
  necessary: boolean
  analytics: boolean
  advertising: boolean
  timestamp: number
}

const STORAGE_KEY = "criccity_consent"
const EXPIRY_DAYS = 365

export function getConsent(): ConsentState | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const state = JSON.parse(raw) as ConsentState
    const age = Date.now() - state.timestamp
    if (age > EXPIRY_DAYS * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return state
  } catch {
    return null
  }
}

export function setConsent(state: Omit<ConsentState, "necessary" | "timestamp">): ConsentState {
  const full: ConsentState = {
    necessary: true,
    analytics: state.analytics,
    advertising: state.advertising,
    timestamp: Date.now(),
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(full))
  } catch {
    // storage full or blocked — consent still applies for this session
  }
  window.dispatchEvent(new CustomEvent("consent-update", { detail: full }))
  return full
}

export function clearConsent(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function hasAnalyticsConsent(): boolean {
  const c = getConsent()
  return c?.analytics === true
}
