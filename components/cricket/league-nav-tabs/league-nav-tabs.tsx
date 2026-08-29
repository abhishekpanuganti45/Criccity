"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"

const tabs = [
  { segment: "", label: "Overview" },
  { segment: "/fixtures", label: "Fixtures" },
  { segment: "/matches", label: "Matches" },
  { segment: "/teams", label: "Teams" },
  { segment: "/points-table", label: "Points Table" },
  { segment: "/most-runs", label: "Most Runs" },
  { segment: "/most-wickets", label: "Most Wickets" },
  { segment: "/stats", label: "Stats" },
  { segment: "/venues", label: "Venues" },
  { segment: "/news", label: "News" },
]

export function LeagueNavTabs({ basePath, season }: { basePath: string; season?: string }) {
  const pathname = usePathname()

  function tabHref(segment: string) {
    if (segment === "") return basePath
    return season ? `${basePath}${segment}/${season}` : `${basePath}${segment}`
  }

  function isActive(segment: string) {
    const tabPath = basePath + segment
    if (segment === "") {
      return pathname === basePath || pathname === basePath + "/"
    }
    return pathname.startsWith(tabPath)
  }

  return (
    <div className="sticky top-14 z-[var(--z-sticky)] border-b border-border bg-surface lg:top-16">
      <Container>
        <nav
          aria-label="League sections"
          className="flex items-center gap-0 overflow-x-auto scrollbar-none"
        >
          {tabs.map((tab) => {
            const active = isActive(tab.segment)
            return (
              <Link
                key={tab.segment}
                href={tabHref(tab.segment)}
                className={cn(
                  "relative flex h-10 shrink-0 items-center whitespace-nowrap px-3 text-nav font-medium transition-colors duration-fast ease-default",
                  active
                    ? "text-brand"
                    : "text-text-secondary hover:text-text-primary",
                  focusRing
                )}
              >
                {tab.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand" />
                )}
              </Link>
            )
          })}
        </nav>
      </Container>
    </div>
  )
}
