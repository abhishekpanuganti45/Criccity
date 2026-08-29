import { Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/empty-state"
import type { SeasonHistoryEntry } from "@/lib/supabase/league-history-queries"

function TeamBadge({
  label,
  team,
}: {
  label: string
  team: { name: string; short_name: string; logo_url: string | null } | null
}) {
  if (!team) return null

  return (
    <div className="flex items-center gap-2">
      <span className="text-caption font-semibold uppercase tracking-wider text-text-muted">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        <TeamLogo
          name={team.name}
          shortName={team.short_name}
          logoUrl={team.logo_url}
          containerClassName="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary"
          fallbackClassName="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[7px] font-semibold text-text-muted"
          imgClassName="size-full object-contain p-0.5"
          imgWidth={20}
          imgHeight={20}
        />
        <span className="text-body-sm font-medium text-text-primary">
          {team.short_name}
        </span>
      </div>
    </div>
  )
}

function SeasonCard({ season }: { season: SeasonHistoryEntry }) {
  const isCompleted = season.seasonStatus === "completed"

  return (
    <div className="rounded-xl border border-border bg-surface p-4 transition-colors hover:bg-surface-hover sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-body-lg font-bold text-text-primary">
          {season.seasonLabel}
        </h3>
        {!isCompleted && (
          <Badge variant="warning">
            {season.seasonStatus === "in_progress" ? "In Progress" : season.seasonStatus}
          </Badge>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <TeamBadge label="Winner" team={season.champion} />
        <TeamBadge label="Runner-Up" team={season.runnerUp} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-body-sm text-text-secondary">
        {season.teamsCount != null && season.teamsCount > 0 && (
          <span>{season.teamsCount} teams</span>
        )}
        {season.matchesPlayed > 0 && (
          <span>{season.matchesPlayed} matches</span>
        )}
      </div>

      {(season.topRunScorer || season.topWicketTaker) && (
        <div
          className={cn(
            "mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-border-subtle pt-3 text-body-sm"
          )}
        >
          {season.topRunScorer && (
            <span className="text-text-secondary">
              <span className="font-medium text-text-primary">
                {season.topRunScorer.name}
              </span>{" "}
              — {season.topRunScorer.runs} runs
            </span>
          )}
          {season.topWicketTaker && (
            <span className="text-text-secondary">
              <span className="font-medium text-text-primary">
                {season.topWicketTaker.name}
              </span>{" "}
              — {season.topWicketTaker.wickets} wickets
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export function SeasonHistory({ seasons }: { seasons: SeasonHistoryEntry[] }) {
  if (seasons.length === 0) {
    return (
      <EmptyState
        icon={<Calendar />}
        title="No season history"
        description="Season records will appear here as seasons are completed."
      />
    )
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {seasons.map((season) => (
        <SeasonCard key={season.seasonLabel} season={season} />
      ))}
    </div>
  )
}
