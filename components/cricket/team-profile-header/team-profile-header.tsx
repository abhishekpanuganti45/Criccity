"use client"

import { useEffect, useLayoutEffect as useReactLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useReactLayoutEffect : useEffect

const tabs = [
  { segment: "", label: "Overview" },
  { segment: "/fixtures", label: "Fixtures" },
  { segment: "/matches", label: "Matches" },
  { segment: "/squad", label: "Squad" },
  { segment: "/stats", label: "Stats" },
  { segment: "/records", label: "Records" },
]

interface Props {
  teamName: string
  teamShortName: string
  teamLogoUrl: string | null
  basePath: string
}

export function TeamProfileHeader({
  teamName,
  teamShortName,
  teamLogoUrl,
  basePath,
}: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const headerRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const [height, setHeight] = useState(140)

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

  useIsomorphicLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const scrollToActive = () => {
      const activeTab = nav.querySelector("[data-active]") as HTMLElement | null
      if (!activeTab) return
      const scrollLeft = activeTab.offsetLeft - nav.offsetWidth / 2 + activeTab.offsetWidth / 2
      nav.scrollLeft = Math.max(0, scrollLeft)
    }
    scrollToActive()
    const raf1 = requestAnimationFrame(scrollToActive)
    const raf2 = requestAnimationFrame(() => requestAnimationFrame(scrollToActive))
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [pathname])

  function isActive(segment: string) {
    const tabPath = basePath + segment
    if (segment === "") {
      return pathname === basePath || pathname === basePath + "/"
    }
    return pathname.startsWith(tabPath)
  }

  return (
    <>
      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-[60] bg-background"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        {/* Row 1: back */}
        <Container>
          <div className="flex h-10 items-center">
            <button
              onClick={() => router.back()}
              className={cn(
                "inline-flex items-center gap-1 text-caption font-medium text-text-muted transition-colors hover:text-text-primary",
                focusRing
              )}
            >
              <ArrowLeft className="size-4" />
              Back
            </button>
          </div>
        </Container>

        {/* Row 2: logo + team name */}
        <Container>
          <div className="flex items-center gap-3.5 pb-3">
            {teamLogoUrl ? (
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-white shadow-soft sm:size-14">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={teamLogoUrl} alt={`${teamName} logo`} className="size-full object-contain p-1.5" />
              </div>
            ) : (
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-grad-brand text-body font-bold text-white shadow-brand sm:size-14">
                {teamShortName.slice(0, 3)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-h3 font-extrabold tracking-tight text-text-primary sm:text-h2" role="presentation">
                {teamName}
              </p>
              <p className="text-body-sm font-semibold uppercase tracking-wider text-text-muted">{teamShortName}</p>
            </div>
          </div>
        </Container>

        {/* Row 3: tabs */}
        <Container>
          <nav
            ref={(el) => {
              navRef.current = el
              if (!el) return
              const activeTab = el.querySelector("[data-active]") as HTMLElement | null
              if (!activeTab) return
              const scrollLeft = activeTab.offsetLeft - el.offsetWidth / 2 + activeTab.offsetWidth / 2
              el.scrollLeft = Math.max(0, scrollLeft)
            }}
            aria-label="Team sections"
            className="flex items-center gap-0 overflow-x-auto scrollbar-none"
            style={{ scrollBehavior: "auto" }}
          >
            {tabs.map((tab) => {
              const active = isActive(tab.segment)
              return (
                <Link
                  key={tab.segment}
                  href={`${basePath}${tab.segment}`}
                  scroll={false}
                  data-active={active || undefined}
                  className={cn(
                    "relative flex h-10 shrink-0 items-center whitespace-nowrap px-3 text-nav font-medium transition-colors duration-fast ease-default",
                    active ? "text-brand" : "text-text-secondary hover:text-text-primary",
                    focusRing
                  )}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute inset-x-1 bottom-0 h-[3px] rounded-full rule-grad" />
                  )}
                </Link>
              )
            })}
          </nav>
        </Container>
        <div className="h-px w-full bg-border" />
      </div>

      <div style={{ height }} aria-hidden="true" />
    </>
  )
}
