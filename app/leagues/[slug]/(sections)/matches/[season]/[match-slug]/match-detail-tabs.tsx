"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn, focusRing } from "@/lib/utils"

const tabs = [
  { segment: "", label: "Match Info" },
  { segment: "/scorecard", label: "Scorecard" },
]

export function MatchDetailTabs({ basePath }: { basePath: string }) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Match sections"
      className="mt-4 flex items-center gap-1 border-b border-border"
    >
      {tabs.map((tab) => {
        const tabPath = basePath + tab.segment
        const active =
          tab.segment === ""
            ? pathname === basePath || pathname === basePath + "/"
            : pathname.startsWith(tabPath)

        return (
          <Link
            key={tab.segment}
            href={tabPath}
            scroll={false}
            className={cn(
              "relative flex h-10 shrink-0 items-center whitespace-nowrap px-4 text-body-sm font-medium transition-colors duration-fast ease-default",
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
  )
}
