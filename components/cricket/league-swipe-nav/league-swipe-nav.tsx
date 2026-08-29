"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

const tabs = [
  { segment: "", label: "Overview" },
  { segment: "/fixtures", label: "Fixtures" },
  { segment: "/matches", label: "Matches" },
  { segment: "/teams", label: "Teams" },
  { segment: "/points-table", label: "Points Table" },
  { segment: "/head-to-head", label: "Head to Head" },
  { segment: "/most-runs", label: "Most Runs" },
  { segment: "/most-wickets", label: "Most Wickets" },
  { segment: "/stats", label: "Stats" },
  { segment: "/venues", label: "Venues" },
  { segment: "/news", label: "News" },
  { segment: "/history", label: "History" },
]

const SWIPE_THRESHOLD = 60
const EDGE_IGNORE = 24

type Direction = "left" | "right" | null

interface Props {
  basePath: string
  season?: string
  children: React.ReactNode
}

function isInsideHorizontalScroller(el: HTMLElement): boolean {
  let node: HTMLElement | null = el
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node)
    const ox = style.overflowX
    if ((ox === "auto" || ox === "scroll") && node.scrollWidth > node.clientWidth) {
      return true
    }
    node = node.parentElement
  }
  return false
}

export function LeagueSwipeNav({ basePath, season, children }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const startRef = useRef<{ x: number; y: number; pointerId: number } | null>(null)
  const [direction, setDirection] = useState<Direction>(null)

  const hrefFor = useCallback((segment: string) => {
    if (segment === "") return basePath
    if (segment === "/history" || segment === "/head-to-head") return `${basePath}${segment}`
    return season ? `${basePath}${segment}/${season}` : `${basePath}${segment}`
  }, [basePath, season])

  const currentIndex = useCallback((): number => {
    let idx = 0
    let bestLen = -1
    tabs.forEach((tab, i) => {
      const tabPath = basePath + tab.segment
      if (tab.segment === "") {
        if (pathname === basePath || pathname === basePath + "/") {
          if (bestLen < 0) { idx = i; bestLen = 0 }
        }
      } else if (pathname.startsWith(tabPath) && tabPath.length > bestLen) {
        idx = i
        bestLen = tabPath.length
      }
    })
    return idx
  }, [basePath, pathname])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    function handlePointerDown(e: PointerEvent) {
      if (e.pointerType !== "touch" && e.pointerType !== "pen") return
      if (e.clientX < EDGE_IGNORE || e.clientX > window.innerWidth - EDGE_IGNORE) return
      const target = e.target as HTMLElement | null
      if (target && isInsideHorizontalScroller(target)) return
      startRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId }
    }

    function handlePointerUp(e: PointerEvent) {
      const start = startRef.current
      startRef.current = null
      if (!start) return
      if (e.pointerId !== start.pointerId) return

      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)

      if (absDx < SWIPE_THRESHOLD) return
      if (absDx < absDy * 1.5) return

      const idx = currentIndex()
      if (dx < 0 && idx < tabs.length - 1) {
        setDirection("left")
        router.push(hrefFor(tabs[idx + 1].segment))
      } else if (dx > 0 && idx > 0) {
        setDirection("right")
        router.push(hrefFor(tabs[idx - 1].segment))
      }
    }

    function handlePointerCancel() {
      startRef.current = null
    }

    el.addEventListener("pointerdown", handlePointerDown)
    el.addEventListener("pointerup", handlePointerUp)
    el.addEventListener("pointercancel", handlePointerCancel)

    return () => {
      el.removeEventListener("pointerdown", handlePointerDown)
      el.removeEventListener("pointerup", handlePointerUp)
      el.removeEventListener("pointercancel", handlePointerCancel)
    }
  }, [currentIndex, hrefFor, router])

  useEffect(() => {
    if (!direction) return
    const timer = setTimeout(() => setDirection(null), 350)
    return () => clearTimeout(timer)
  }, [direction, pathname])

  return (
    <div
      ref={containerRef}
      className="overflow-x-clip [&_section]:!py-4 md:[&_section]:!py-6 [&_section:first-of-type]:!pt-0 [&>*>*:first-child_section:first-child]:!pt-0 touch-pan-y"
    >
      <div
        key={pathname}
        className={cn(
          "will-change-transform",
          direction === "left" && "animate-slide-in-right",
          direction === "right" && "animate-slide-in-left"
        )}
      >
        {children}
      </div>
    </div>
  )
}
