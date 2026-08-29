"use client"

import { useState, useEffect } from "react"
import { GoogleAnalytics } from "@next/third-parties/google"
import { getConsent } from "@/lib/consent"

export function AnalyticsLoader({ gaId }: { gaId: string }) {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    const check = () => setAllowed(getConsent()?.analytics === true)
    check()

    const handler = () => check()
    window.addEventListener("consent-update", handler)
    return () => window.removeEventListener("consent-update", handler)
  }, [])

  if (!allowed) return null
  return <GoogleAnalytics gaId={gaId} />
}
