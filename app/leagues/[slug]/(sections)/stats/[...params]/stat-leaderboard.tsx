"use client"

import Link from "next/link"
import { useRef, useEffect } from "react"
import { BarChart3 } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { Tooltip } from "@/components/ui/tooltip"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"

const STAT_TOOLTIPS: Record<string, string> = {
  Mat: "Matches Played",
  Inn: "Innings",
  Runs: "Runs Scored",
  Avg: "Batting / Bowling Average",
  SR: "Strike Rate",
  Econ: "Economy Rate",
  Wkts: "Wickets Taken",
  BBI: "Best Bowling in Innings",
  HS: "Highest Score",
  "4s": "Fours",
  "6s": "Sixes",
  "50s": "Half Centuries",
  "100s": "Centuries",
  "4WH": "Four-Wicket Hauls",
  "5WH": "Five-Wicket Hauls",
  Ov: "Overs Bowled",
  Balls: "Balls Faced",
  Dots: "Dot Balls",
  Maidens: "Maiden Overs",
  Pos: "Position",
}
import {
  ALL_STAT_CONFIGS,
  BATTING_STAT_CONFIGS,
  BOWLING_STAT_CONFIGS,
  type StatColumnDef,
} from "@/lib/stats/stat-config"

interface LeaderboardRow {
  playerName: string
  teamShortName: string
  teamLogoUrl: string | null
  values: Record<string, string | number>
}

function StatTabs({
  currentSlug,
  basePath,
  season,
}: {
  currentSlug: string
  basePath: string
  season: string
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (activeRef.current && scrollRef.current) {
      const container = scrollRef.current
      const el = activeRef.current
      const left = el.offsetLeft - container.offsetWidth / 2 + el.offsetWidth / 2
      container.scrollTo({ left: Math.max(0, left), behavior: "smooth" })
    }
  }, [currentSlug])

  const currentConfig = ALL_STAT_CONFIGS.find((c) => c.slug === currentSlug)
  const isBatting = currentConfig?.category === "batting"
  const configs = isBatting ? BATTING_STAT_CONFIGS : BOWLING_STAT_CONFIGS

  return (
    <div
      ref={scrollRef}
      className="scrollbar-hide flex overflow-x-auto border-b border-border px-4 sm:px-6 lg:px-8"
      role="tablist"
      aria-label="Stats"
    >
      {configs.map((c) => {
        const isActive = c.slug === currentSlug
        return (
          <Link
            key={c.slug}
            ref={isActive ? activeRef : undefined}
            href={`${basePath}/stats/${c.slug}/${season}`}
            role="tab"
            aria-selected={isActive}
            className={cn(
              "relative flex h-10 shrink-0 items-center whitespace-nowrap px-3 text-[13px] font-medium transition-colors sm:px-4 sm:text-body",
              isActive
                ? "text-text-primary"
                : "text-text-muted hover:text-text-secondary"
            )}
          >
            {c.title}
            {isActive && (
              <span className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-brand" />
            )}
          </Link>
        )
      })}
    </div>
  )
}

export function StatLeaderboard({
  statSlug,
  statTitle,
  statCategory,
  columns,
  rows,
  basePath,
  season,
}: {
  statSlug: string
  statTitle: string
  statCategory: "batting" | "bowling"
  columns: StatColumnDef[]
  relatedSlugs: string[]
  rows: LeaderboardRow[]
  leagueName: string
  leagueSlug: string
  season: string
  seasons: string[]
  basePath: string
}) {
  return (
    <div className="w-full">
      {/* ── Stat category tabs ────────────────────── */}
      <StatTabs currentSlug={statSlug} basePath={basePath} season={season} />

      {/* ── Leaderboard ───────────────────────────── */}
      {rows.length === 0 ? (
        <EmptyState
          className="py-16"
          icon={<BarChart3 />}
          title="Statistics aren't available yet"
          description={`${statTitle} data will appear here once matches have been played this season.`}
        />
      ) : (
        <div className="w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-background-secondary/40">
                <th className="w-10 py-2 pl-4 text-center text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:w-14 sm:py-3 sm:pl-6 sm:text-caption lg:pl-8">
                  Pos
                </th>
                <th className="py-2 pl-2 pr-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:py-3 sm:text-caption">
                  Player
                </th>
                {columns.map((col, ci) => {
                  const tip = STAT_TOOLTIPS[col.label]
                  return (
                    <th
                      key={col.key}
                      className={cn(
                        "px-2 py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:px-4 sm:py-3 sm:text-caption",
                        ci === columns.length - 1 && "pr-4 sm:pr-6 lg:pr-8"
                      )}
                    >
                      {tip ? (
                        <Tooltip content={tip}>
                          <span tabIndex={0}>{col.label}</span>
                        </Tooltip>
                      ) : (
                        col.label
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={i}
                  className={cn(
                    "border-b border-border/30 last:border-0",
                    i === 0 && statCategory === "batting" && "bg-orange-cap/5",
                    i === 0 && statCategory === "bowling" && "bg-purple-cap/5"
                  )}
                >
                  <td className="w-10 py-3 pl-4 text-center text-[13px] font-bold tabular-nums text-text-muted sm:w-14 sm:pl-6 sm:text-body lg:pl-8">
                    {i + 1}
                  </td>

                  <td className="py-3 pl-2 pr-2">
                    <p className="text-[13px] font-semibold leading-snug text-text-primary sm:text-body">
                      {row.playerName}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <TeamLogo
                        shortName={row.teamShortName}
                        logoUrl={row.teamLogoUrl}
                        containerClassName="flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-5"
                        imgWidth={20}
                        imgHeight={20}
                        fallbackVariant="none"
                      />
                      <span className="text-[11px] text-text-muted">{row.teamShortName}</span>
                    </div>
                  </td>

                  {columns.map((col, ci) => {
                    const isLast = ci === columns.length - 1
                    return (
                      <td
                        key={col.key}
                        className={cn(
                          "px-2 py-3 text-right tabular-nums sm:px-4",
                          isLast
                            ? "pr-4 text-[15px] font-bold text-text-primary sm:pr-6 sm:text-h4 lg:pr-8"
                            : "text-[13px] font-medium text-text-secondary sm:text-body"
                        )}
                      >
                        {row.values[col.key] ?? "-"}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
