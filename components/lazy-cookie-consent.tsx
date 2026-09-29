"use client"

import dynamic from "next/dynamic"

const CookieConsent = dynamic(
  () => import("@/components/cookie-consent").then((m) => m.CookieConsent),
  { ssr: false }
)

export function LazyCookieConsent() {
  return <CookieConsent />
}
