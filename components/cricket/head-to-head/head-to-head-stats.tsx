import { cn } from "@/lib/utils"
import type { H2HStats, H2HAdditionalStats } from "@/lib/supabase/head-to-head-queries"

interface TeamInfo {
  short_name: string
}

function StatCard({
  label,
  valueA,
  valueB,
  highlightHigher = false,
}: {
  label: string
  valueA: string | number | null
  valueB: string | number | null
  highlightHigher?: boolean
}) {
  const numA = typeof valueA === "number" ? valueA : null
  const numB = typeof valueB === "number" ? valueB : null
  const aWins = highlightHigher && numA !== null && numB !== null && numA > numB
  const bWins = highlightHigher && numA !== null && numB !== null && numB > numA

  return (
    <div className="flex items-center rounded-xl border border-border bg-surface px-5 py-4">
      <span
        className={cn(
          "flex-1 text-left tabular-nums text-h3 font-bold",
          aWins ? "text-success-text" : "text-text-primary"
        )}
      >
        {valueA ?? "-"}
      </span>
      <span className="shrink-0 text-center text-body font-medium text-text-muted">
        {label}
      </span>
      <span
        className={cn(
          "flex-1 text-right tabular-nums text-h3 font-bold",
          bWins ? "text-success-text" : "text-text-primary"
        )}
      >
        {valueB ?? "-"}
      </span>
    </div>
  )
}

export function HeadToHeadStats({
  stats,
  additionalStats,
  teamA,
  teamB,
}: {
  stats: H2HStats
  additionalStats: H2HAdditionalStats
  teamA: TeamInfo
  teamB: TeamInfo
}) {
  const teamALost = stats.teamBWins
  const teamBLost = stats.teamAWins

  return (
    <div className="space-y-3">
      <StatCard label="Matches Played" valueA={stats.totalMatches} valueB={stats.totalMatches} />
      <StatCard label="Won" valueA={stats.teamAWins} valueB={stats.teamBWins} highlightHigher />
      <StatCard label="Lost" valueA={teamALost} valueB={teamBLost} />
      <StatCard label="No Result" valueA={stats.noResult} valueB={stats.noResult} />
      <StatCard label="Highest Score" valueA={stats.teamAHighest} valueB={stats.teamBHighest} />
      <StatCard label="Lowest Score" valueA={stats.teamALowest} valueB={stats.teamBLowest} />

      {/* Additional stats as cards */}
      {additionalStats.teamAWinPct && additionalStats.teamBWinPct && (
        <StatCard label="Win %" valueA={`${additionalStats.teamAWinPct}%`} valueB={`${additionalStats.teamBWinPct}%`} />
      )}

      {/* Single-value stats */}
      {(additionalStats.currentStreak || additionalStats.biggestWinMargin || additionalStats.closestMatch || additionalStats.mostRecentDate) && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {additionalStats.currentStreak && (
            <div className="rounded-xl border border-border bg-surface px-5 py-4">
              <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
                Current Streak
              </p>
              <p className="mt-1 text-body-lg font-bold text-text-primary">
                {additionalStats.currentStreak.teamName} ({additionalStats.currentStreak.count} win{additionalStats.currentStreak.count !== 1 ? "s" : ""})
              </p>
            </div>
          )}
          {additionalStats.biggestWinMargin && (
            <div className="rounded-xl border border-border bg-surface px-5 py-4">
              <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
                Biggest Win
              </p>
              <p className="mt-1 text-body-lg font-bold text-text-primary">
                {additionalStats.biggestWinMargin}
              </p>
            </div>
          )}
          {additionalStats.closestMatch && (
            <div className="rounded-xl border border-border bg-surface px-5 py-4">
              <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
                Closest Match
              </p>
              <p className="mt-1 text-body-lg font-bold text-text-primary">
                {additionalStats.closestMatch}
              </p>
            </div>
          )}
          {additionalStats.mostRecentDate && (
            <div className="rounded-xl border border-border bg-surface px-5 py-4">
              <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
                Most Recent
              </p>
              <p className="mt-1 text-body-lg font-bold text-text-primary">
                {new Date(additionalStats.mostRecentDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Last 5 */}
      {additionalStats.last5.length > 0 && (
        <div className="mt-3 rounded-xl border border-border bg-surface px-5 py-4">
          <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
            Last {additionalStats.last5.length} Meetings
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            {additionalStats.last5.map((result, i) => (
              <div
                key={i}
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg text-caption font-bold",
                  result.winner === teamA.short_name
                    ? "bg-success-subtle text-success-text"
                    : result.winner === teamB.short_name
                      ? "bg-danger-subtle text-danger-text"
                      : "bg-background-secondary text-text-muted"
                )}
                title={result.winner ?? "No result"}
              >
                {result.winner ? result.winner.slice(0, 3) : "NR"}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
