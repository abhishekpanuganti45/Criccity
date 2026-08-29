import { BarChart3 } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import type { LeagueRecordEntry } from "@/lib/supabase/league-history-queries"

function RecordCard({ record }: { record: LeagueRecordEntry }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 transition-colors hover:bg-surface-hover">
      <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
        {record.label}
      </p>
      <p className="mt-1.5 text-h3 font-bold tabular-nums text-text-primary">
        {record.valueDisplay ?? record.valueNumeric}
      </p>
      {(record.playerName || record.teamShortName) && (
        <p className="mt-1 text-body-sm text-text-secondary">
          {record.playerName}
          {record.playerName && record.teamShortName && (
            <span className="text-text-muted"> ({record.teamShortName})</span>
          )}
          {!record.playerName && record.teamName}
        </p>
      )}
    </div>
  )
}

export function LeagueRecords({ records }: { records: LeagueRecordEntry[] }) {
  if (records.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 />}
        title="No records available"
        description="League records will appear here once matches are played."
      />
    )
  }

  const battingRecords = records.filter(
    (r) =>
      r.recordType.includes("batting") ||
      r.recordType.includes("score") ||
      r.recordType.includes("sixes") ||
      r.recordType === "most_runs_league"
  )
  const bowlingRecords = records.filter(
    (r) =>
      r.recordType.includes("bowling") ||
      r.recordType.includes("economy") ||
      r.recordType === "most_wickets_league"
  )
  const teamRecords = records.filter(
    (r) =>
      r.recordType.includes("team") ||
      r.recordType.includes("win_by")
  )

  return (
    <div className="space-y-6">
      {battingRecords.length > 0 && (
        <div>
          <h3 className="text-h4 font-bold tracking-tight text-text-primary sm:text-h3">
            Batting Records
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {battingRecords.map((r) => (
              <RecordCard key={r.recordType} record={r} />
            ))}
          </div>
        </div>
      )}

      {bowlingRecords.length > 0 && (
        <div>
          <h3 className="text-h4 font-bold tracking-tight text-text-primary sm:text-h3">
            Bowling Records
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bowlingRecords.map((r) => (
              <RecordCard key={r.recordType} record={r} />
            ))}
          </div>
        </div>
      )}

      {teamRecords.length > 0 && (
        <div>
          <h3 className="text-h4 font-bold tracking-tight text-text-primary sm:text-h3">
            Team Records
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {teamRecords.map((r) => (
              <RecordCard key={r.recordType} record={r} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
