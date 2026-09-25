"use client"

import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { Tooltip } from "@/components/ui/tooltip"

const STAT_TOOLTIPS: Record<string, string> = {
  Mat: "Matches Played",
  Inn: "Innings",
  Avg: "Average",
  SR: "Strike Rate",
  Econ: "Economy Rate",
  Wkts: "Wickets Taken",
}

interface StatItem {
  label: string
  value: string | number
}

interface LeaderboardEntry {
  rank: number
  playerName: string
  teamShortName: string
  teamLogoUrl?: string
  primaryValue: string | number
  primaryLabel: string
  stats: StatItem[]
}

function PlayerAvatar({ name }: { name: string }) {
  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-body-sm font-semibold text-text-muted sm:size-11">
      {name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
    </div>
  )
}

export function CapLeaderboard({
  variant,
  entries,
}: {
  variant: "orange" | "purple"
  entries: LeaderboardEntry[]
}) {
  const accentClass = variant === "orange" ? "text-orange-cap" : "text-purple-cap"

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <div
          key={entry.rank}
          className="rounded-lg border border-border bg-surface p-3.5 sm:p-4"
        >
          <div className="flex items-center gap-3">
            <span className="w-6 text-center text-body-sm font-bold tabular-nums text-text-muted">
              {entry.rank}
            </span>

            <PlayerAvatar name={entry.playerName} />

            <div className="min-w-0 flex-1">
              <p className="truncate text-body font-semibold text-text-primary">
                {entry.playerName}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <TeamLogo
                  shortName={entry.teamShortName}
                  logoUrl={entry.teamLogoUrl}
                  containerClassName="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full"
                  fallbackClassName="text-caption text-text-muted"
                  fallbackVariant="text"
                  alt={`${entry.teamShortName} logo`}
                  imgWidth={20}
                  imgHeight={20}
                  useNextImage
                />
                <span className="text-caption text-text-muted">{entry.teamShortName}</span>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className={`text-h4 font-bold tabular-nums ${accentClass} sm:text-h3`}>
                {entry.primaryValue}
              </p>
              <p className="text-[10px] text-text-muted sm:text-caption">{entry.primaryLabel}</p>
            </div>
          </div>

          {entry.stats.length > 0 && (
            <div className="mt-3 flex items-center gap-4 border-t border-border/50 pt-3 pl-9 sm:pl-10">
              {entry.stats.map((stat) => {
                const tip = STAT_TOOLTIPS[stat.label]
                return (
                  <div key={stat.label} className="text-center">
                    <p className="text-[10px] text-text-muted">
                      {tip ? (
                        <Tooltip content={tip}>
                          <span tabIndex={0}>{stat.label}</span>
                        </Tooltip>
                      ) : (
                        stat.label
                      )}
                    </p>
                    <p className="mt-0.5 text-body-sm font-semibold tabular-nums text-text-primary">
                      {stat.value}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
