import { cn } from "@/lib/utils"
import type { getSeasonMatches } from "@/lib/supabase/league-queries"

export function SectionHeader({
  overline,
  title,
}: {
  overline?: string
  title: string
}) {
  return (
    <div>
      {overline && (
        <span className="text-overline font-semibold uppercase tracking-widest text-text-muted">
          {overline}
        </span>
      )}
      <h2 className={cn("text-h2 font-bold tracking-tight text-text-primary", overline && "mt-1")}>
        {title}
      </h2>
    </div>
  )
}

export function formatMatchResult(match: Awaited<ReturnType<typeof getSeasonMatches>>[number]): string {
  if (!match.winner) {
    if (match.result_type === "tie") return "Match tied"
    if (match.result_type === "no_result") return "No result"
    if (match.result_type === "abandoned") return "Match abandoned"
    return ""
  }
  if (match.win_by_runs && match.win_by_runs > 0) {
    return `${match.winner.short_name} won by ${match.win_by_runs} runs`
  }
  if (match.win_by_wickets && match.win_by_wickets > 0) {
    return `${match.winner.short_name} won by ${match.win_by_wickets} wickets`
  }
  return `${match.winner.short_name} won`
}

export function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  } catch {
    return dateStr
  }
}

export function formatSeasonDates(start: string | null, end: string | null): string {
  if (!start && !end) return ""
  const parts: string[] = []
  if (start) parts.push(formatDate(start))
  if (end) parts.push(formatDate(end))
  return parts.join(" — ")
}
