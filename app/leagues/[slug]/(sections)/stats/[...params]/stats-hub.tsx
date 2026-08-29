"use client"

import Link from "next/link"
import { ChevronRight, Trophy, Target } from "lucide-react"
import { cn } from "@/lib/utils"

interface HubStatItem {
  slug: string
  title: string
  hubDescription: string
  leaderName: string | null
  leaderValue: string | number | null
  valueUnit: string
}

function StatRow({ item, href }: { item: HubStatItem; href: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 border-b border-border/40 px-4 py-3.5 transition-colors duration-fast last:border-0 hover:bg-surface-hover"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-text-primary sm:text-body-lg">{item.title}</p>
        {item.leaderName ? (
          <p className="mt-0.5 truncate text-[13px] text-text-secondary sm:text-body-sm">
            {item.leaderName}
            <span className="ml-1.5 font-bold tabular-nums text-text-primary">
              {item.leaderValue}
            </span>
            <span className="ml-1 text-text-muted">{item.valueUnit}</span>
          </p>
        ) : (
          <p className="mt-0.5 text-[13px] text-text-muted sm:text-body-sm">{item.hubDescription}</p>
        )}
      </div>
      <ChevronRight className="size-5 shrink-0 text-text-muted transition-transform duration-fast group-hover:translate-x-0.5" />
    </Link>
  )
}

function StatSection({
  title,
  icon,
  accentColor,
  items,
  basePath,
  season,
}: {
  title: string
  icon: React.ReactNode
  accentColor: string
  items: HubStatItem[]
  basePath: string
  season: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center gap-2.5 border-b border-border bg-background-secondary/40 px-4 py-3">
        <div className={cn("flex size-7 items-center justify-center rounded-lg", accentColor)}>
          {icon}
        </div>
        <h3 className="text-[15px] font-bold tracking-tight text-text-primary sm:text-h4">{title}</h3>
      </div>
      {items.map((item) => (
        <StatRow
          key={item.slug}
          item={item}
          href={`${basePath}/stats/${item.slug}/${season}`}
        />
      ))}
    </div>
  )
}

export function StatsHub({
  battingItems,
  bowlingItems,
  basePath,
  season,
}: {
  battingItems: HubStatItem[]
  bowlingItems: HubStatItem[]
  basePath: string
  season: string
}) {
  return (
    <div className="space-y-4">
      <StatSection
        title="Batting"
        icon={<Trophy className="size-4 text-orange-cap" />}
        accentColor="bg-orange-cap/10"
        items={battingItems}
        basePath={basePath}
        season={season}
      />
      <StatSection
        title="Bowling"
        icon={<Target className="size-4 text-purple-cap" />}
        accentColor="bg-purple-cap/10"
        items={bowlingItems}
        basePath={basePath}
        season={season}
      />
    </div>
  )
}
