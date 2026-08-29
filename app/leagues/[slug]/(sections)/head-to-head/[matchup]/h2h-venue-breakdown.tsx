import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

interface VenueEntry {
  name: string
  city: string | null
  teamAWins: number
  teamBWins: number
  total: number
}

export function H2HVenueBreakdown({
  venues,
  teamAShortName,
  teamBShortName,
}: {
  venues: VenueEntry[]
  teamAShortName: string
  teamBShortName: string
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2.5 pr-3 text-caption font-semibold uppercase tracking-wider text-text-muted">
              Venue
            </th>
            <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              Matches
            </th>
            <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              {teamAShortName}
            </th>
            <th className="px-3 py-2.5 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              {teamBShortName}
            </th>
            <th className="py-2.5 pl-3 text-center text-caption font-semibold uppercase tracking-wider text-text-muted">
              NR
            </th>
          </tr>
        </thead>
        <tbody>
          {venues.map((v) => {
            const nr = v.total - v.teamAWins - v.teamBWins
            return (
              <tr
                key={v.name}
                className="border-b border-border-subtle transition-colors hover:bg-surface-hover"
              >
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-3 shrink-0 text-text-muted" aria-hidden="true" />
                    <span className="text-body-sm font-medium text-text-primary">
                      {v.name}
                    </span>
                    {v.city && (
                      <span className="text-caption text-text-muted">{v.city}</span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 text-center text-body-sm tabular-nums text-text-secondary">
                  {v.total}
                </td>
                <td className={cn(
                  "px-3 py-3 text-center text-body-sm tabular-nums font-medium",
                  v.teamAWins > v.teamBWins ? "text-success-text" : "text-text-primary"
                )}>
                  {v.teamAWins}
                </td>
                <td className={cn(
                  "px-3 py-3 text-center text-body-sm tabular-nums font-medium",
                  v.teamBWins > v.teamAWins ? "text-success-text" : "text-text-primary"
                )}>
                  {v.teamBWins}
                </td>
                <td className="py-3 pl-3 text-center text-body-sm tabular-nums text-text-muted">
                  {nr}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
