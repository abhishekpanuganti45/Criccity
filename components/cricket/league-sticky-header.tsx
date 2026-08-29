"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

interface LeagueStickyHeaderProps {
  slug: string
  season: string
  rank?: number
  threshold?: number
}

export function LeagueStickyHeader({ slug, season, rank = 1, threshold = 120 }: LeagueStickyHeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const router = useRouter()

  const year = season.match(/\d{4}/)?.[0] ?? ""
  const label = year ? `${slug.toUpperCase()}-${year}` : slug.toUpperCase()

  useEffect(() => {
    const onScroll = () => {
      const y =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0
      setScrolled(y > threshold)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [threshold])

  return (
    <>
      {/* Spacer so page content doesn't slide under the fixed bar */}
      <div className="h-12" aria-hidden="true" />

      <div
        className={cn(
          "fixed inset-x-0 top-0 z-[60] flex h-12 items-center bg-background transition-colors duration-200",
          scrolled && "border-b border-border"
        )}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => {
              if (window.history.length > 1) {
                router.back()
              } else {
                router.push("/")
              }
            }}
            className="flex items-center gap-1.5 -ml-1 h-9 rounded-md pr-2 pl-1 text-text-primary transition-colors active:bg-surface"
          >
            <ArrowLeft className="size-5" />
            <span
              className={cn(
                "text-body-sm font-semibold whitespace-nowrap transition-all duration-200",
                scrolled
                  ? "max-w-[240px] opacity-100"
                  : "max-w-0 opacity-0 overflow-hidden"
              )}
            >
              {label}
            </span>
          </button>

          {/* CC RANK badge — MVP: hidden until post-launch */}
          {false && (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] tracking-wide">
            <span className="font-medium text-text-muted">
              {scrolled ? "CC" : "CC RANK"}
            </span>
            <span className="font-bold text-text-primary">#{rank}</span>
          </span>
          )}
        </div>
      </div>
    </>
  )
}
