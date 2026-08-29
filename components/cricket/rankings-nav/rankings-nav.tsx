"use client"

import Link from "next/link"
import { cn, focusRing } from "@/lib/utils"
import { RANKING_CATEGORIES, RANKING_FORMATS, CATEGORY_LABELS, FORMAT_LABELS } from "@/lib/rankings/types"
import type { RankingCategory, RankingFormat } from "@/lib/rankings/types"

interface RankingsNavProps {
  activeCategory: RankingCategory
  activeFormat: RankingFormat
}

export function RankingsNav({ activeCategory, activeFormat }: RankingsNavProps) {
  return (
    <div className="space-y-1">
      <nav
        aria-label="Ranking category"
        className="flex items-center justify-center gap-0 overflow-x-auto border-b border-border scrollbar-none"
      >
        {RANKING_CATEGORIES.map((cat) => {
          const isActive = cat === activeCategory
          const href = `/rankings/icc/men/${cat}/${activeFormat}`
          return (
            <Link
              key={cat}
              href={href}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex h-10 shrink-0 items-center whitespace-nowrap px-3 text-nav font-medium transition-colors duration-fast ease-default",
                isActive ? "text-brand" : "text-text-secondary hover:text-text-primary",
                focusRing
              )}
            >
              {CATEGORY_LABELS[cat]}
              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand" />
              )}
            </Link>
          )
        })}
      </nav>

      <nav
        aria-label="Format"
        className="flex items-center justify-center gap-0 overflow-x-auto scrollbar-none"
      >
        {RANKING_FORMATS.map((fmt) => {
          const isActive = fmt === activeFormat
          const href = `/rankings/icc/men/${activeCategory}/${fmt}`
          return (
            <Link
              key={fmt}
              href={href}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex h-9 shrink-0 items-center whitespace-nowrap px-3 text-[13px] font-medium transition-colors duration-fast ease-default sm:text-body",
                isActive ? "text-text-primary" : "text-text-muted hover:text-text-secondary",
                focusRing
              )}
            >
              {FORMAT_LABELS[fmt]}
              {isActive && (
                <span className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-brand" />
              )}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
