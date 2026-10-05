"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Calendar, ChevronDown, ArrowLeft, Check } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"

interface Tab {
  segment: string
  label: string
  matchTab?: boolean
}

const baseTabs: Tab[] = [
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

const matchExtraTabs: Tab[] = [
  { segment: "/info", label: "Info", matchTab: true },
  { segment: "/scorecard", label: "Scorecard", matchTab: true },
]

interface SeasonOption {
  label: string
  slug: string
  dates: string | null
}

const LEAGUE_COLORS: Record<string, string> = {
  sa20: "#00A651",
  ilt20: "#1B5EB8",
  lpl: "#E31837",
  mlc: "#002B5C",
  npl: "#003DA5",
  "european-t20-premier-league": "#0055A4",
  "the-hundred": "#6B2D8B",
}

function lighten(hex: string, amount: number): string {
  const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amount)
  const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amount)
  const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amount)
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
}

function darken(hex: string, amount: number): string {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amount)
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amount)
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amount)
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
}

interface Props {
  leagueName: string
  leagueSlug?: string
  seasonLabel: string
  seasonSlug: string
  seasonDates: string | null
  basePath: string
  rank?: number
  seasons?: SeasonOption[]
}

export function LeaguePinnedHeader({
  leagueName,
  leagueSlug,
  seasonLabel,
  seasonSlug,
  seasonDates,
  basePath,
  rank = 1,
  seasons = [],
}: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const headerRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const [height, setHeight] = useState(180)
  const [seasonOpen, setSeasonOpen] = useState(false)
  const seasonRef = useRef<HTMLDivElement>(null)

  // On the overview page, the season can be overridden via ?season= query param
  const seasonOverride = searchParams.get("season")
  const overriddenSeason = seasonOverride ? seasons.find((s) => s.slug === seasonOverride) : null
  const effectiveSlug = overriddenSeason?.slug ?? seasonSlug
  const effectiveLabel = overriddenSeason?.label ?? seasonLabel
  const effectiveDates = overriddenSeason?.dates ?? seasonDates

  useEffect(() => {
    const el = headerRef.current
    if (!el) return

    const update = () => setHeight(el.offsetHeight)
    update()

    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [])

  const scrollToActive = useCallback(() => {
    const nav = navRef.current
    if (!nav) return
    const activeTab = nav.querySelector("[data-active]") as HTMLElement | null
    if (!activeTab) return
    const left = activeTab.offsetLeft - nav.offsetWidth / 2 + activeTab.offsetWidth / 2
    nav.scrollTo({ left: Math.max(0, left), behavior: "instant" as ScrollBehavior })
  }, [])

  useEffect(() => {
    scrollToActive()
    const raf1 = requestAnimationFrame(scrollToActive)
    const raf2 = requestAnimationFrame(() => requestAnimationFrame(scrollToActive))
    const timer = setTimeout(scrollToActive, 100)
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      clearTimeout(timer)
    }
  }, [pathname, scrollToActive])

  useEffect(() => {
    if (!seasonOpen) return
    function handleClick(e: MouseEvent) {
      if (seasonRef.current && !seasonRef.current.contains(e.target as Node)) {
        setSeasonOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [seasonOpen])

  function navigateToSeason(selected: string) {
    setSeasonOpen(false)
    const rest = pathname.replace(basePath, "").replace(/^\//, "")
    const section = rest.split("/")[0]
    if (!section || section === "") {
      router.push(`${basePath}?season=${selected}`)
    } else if (seasonlessSegments.has(`/${section}`)) {
      router.push(`${basePath}/${section}`)
    } else if (section === "stats") {
      const parts = rest.split("/")
      const statSlug = parts.length >= 3 ? parts[1] : null
      router.push(statSlug
        ? `${basePath}/stats/${statSlug}/${selected}`
        : `${basePath}/stats/${selected}`)
    } else {
      router.push(`${basePath}/${section}/${selected}`)
    }
  }

  const displayName = effectiveLabel ? `${leagueName} ${effectiveLabel.match(/\d{4}(?:\/\d{2,4})?/)?.[0] ?? ""}`.trim() : leagueName

  const base = LEAGUE_COLORS[leagueSlug ?? ""] ?? "#374151"
  const light = lighten(base, 30)
  const dark = darken(base, 50)
  const headerBg = `linear-gradient(135deg, ${light} 0%, ${base} 50%, ${dark} 100%)`

  const seasonlessSegments = new Set(["/history", "/head-to-head"])

  // Detect match detail pages: /leagues/{slug}/matches/{season}/{match-slug}[/scorecard]
  const matchDetailMatch = pathname.match(
    new RegExp(`^${basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/matches/([^/]+)/([^/]+)`)
  )
  const isMatchDetail = !!matchDetailMatch
  const matchBasePath = matchDetailMatch
    ? `${basePath}/matches/${matchDetailMatch[1]}/${matchDetailMatch[2]}`
    : ""

  // Insert Info + Scorecard after Matches when on a match detail page
  const tabs: Tab[] = isMatchDetail
    ? [
        ...baseTabs.slice(0, 3), // Overview, Fixtures, Matches
        ...matchExtraTabs,       // Info, Scorecard
        ...baseTabs.slice(3),    // Teams, Points Table, ...
      ]
    : baseTabs

  function tabHref(tab: Tab) {
    if (tab.matchTab) {
      return tab.segment === "/info" ? matchBasePath : `${matchBasePath}${tab.segment}`
    }
    if (tab.segment === "") return basePath
    if (seasonlessSegments.has(tab.segment)) return `${basePath}${tab.segment}`
    return effectiveSlug ? `${basePath}${tab.segment}/${effectiveSlug}` : `${basePath}${tab.segment}`
  }

  function isActiveTab(tab: Tab) {
    if (tab.matchTab) {
      if (tab.segment === "/info") {
        return pathname === matchBasePath || pathname === matchBasePath + "/"
      }
      return pathname.startsWith(matchBasePath + tab.segment)
    }
    const tabPath = basePath + tab.segment
    if (tab.segment === "") {
      return pathname === basePath || pathname === basePath + "/"
    }
    if (tab.segment === "/matches" && isMatchDetail) return false
    return pathname.startsWith(tabPath)
  }

  return (
    <>
      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-[60]"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)", background: headerBg }}
      >
        {/* Row 1: back + rank */}
        <Container>
          <div className="flex h-10 items-center justify-between gap-4">
            <button
              onClick={() => router.back()}
              className={cn(
                "inline-flex items-center gap-1 text-caption font-medium text-white/70 transition-colors hover:text-white",
                focusRing
              )}
            >
              <ArrowLeft className="size-4" />
              Back
            </button>
            {/* CC RANK badge — MVP: hidden until post-launch */}
            {false && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] tracking-wide">
              <span className="font-medium text-text-muted">CC RANK</span>
              <span className="font-bold text-text-primary">#{rank}</span>
            </span>
            )}
          </div>
        </Container>

        {/* Row 2: title + date + season selector */}
        <Container>
          <div className="pb-3 pt-1">
            <p className="font-display text-h3 font-extrabold tracking-tight text-white sm:text-h2" role="presentation">
              {displayName}
            </p>
            <div className="mt-1 flex items-center gap-3">
              {effectiveDates && (
                <div className="flex items-center gap-1.5 text-body-sm text-white/80">
                  <Calendar className="size-3.5" />
                  <span>{effectiveDates}</span>
                </div>
              )}
              {seasons.length > 0 && (
                <div className="relative ml-auto" ref={seasonRef}>
                  <button
                    type="button"
                    onClick={() => setSeasonOpen((v) => !v)}
                    style={{ WebkitTapHighlightColor: "transparent" }}
                    className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/15 py-0.5 pl-2.5 pr-1.5 text-xs font-semibold tabular-nums text-white backdrop-blur-sm outline-none"
                  >
                    {seasons.find((s) => s.slug === effectiveSlug)?.label ?? effectiveLabel}
                    <ChevronDown className={cn("size-3 text-white/70 transition-transform duration-200", seasonOpen && "rotate-180")} />
                  </button>

                  {seasonOpen && (
                    <div
                      className="absolute right-0 top-full z-[80] mt-1.5 min-w-[10rem] overflow-hidden rounded-lg border border-white/15 shadow-lg backdrop-blur-xl"
                      style={{ backgroundColor: darken(base, 30) + "e6" }}
                    >
                      {seasons.map((s) => {
                        const selected = s.slug === effectiveSlug
                        return (
                          <button
                            key={s.slug}
                            type="button"
                            onClick={() => navigateToSeason(s.slug)}
                            style={{ WebkitTapHighlightColor: "transparent" }}
                            className={cn(
                              "flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium tabular-nums text-white/90 transition-colors",
                              selected ? "bg-white/20 text-white" : "hover:bg-white/10 active:bg-white/10"
                            )}
                          >
                            <span className="flex-1">{s.label}</span>
                            {selected && <Check className="size-3 text-white" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </Container>

        {/* Row 3: tabs */}
        <div>
          <Container>
            <nav
              ref={navRef}
              aria-label="League sections"
              className="flex items-center gap-0 overflow-x-auto scrollbar-none"
            >
              {tabs.map((tab) => {
                const active = isActiveTab(tab)
                return (
                  <Link
                    key={tab.matchTab ? `match-${tab.segment}` : tab.segment}
                    href={tabHref(tab)}
                    scroll={false}
                    data-active={active || undefined}
                    className={cn(
                      "relative flex h-10 shrink-0 items-center whitespace-nowrap px-3 text-nav font-medium transition-colors duration-fast ease-default",
                      active ? "text-white" : "text-white/60 hover:text-white/90",
                      focusRing
                    )}
                  >
                    {tab.label}
                    {active && (
                      <span className="absolute inset-x-1 bottom-0 h-[3px] rounded-full bg-white" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </Container>
        </div>
      </div>

      {/* Spacer to offset page content by header height */}
      <div style={{ height: height + 8 }} aria-hidden="true" />
    </>
  )
}
