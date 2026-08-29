"use client"

import { useState } from "react"
import { ChevronDown, Users } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import { cn, focusRing } from "@/lib/utils"

interface SquadPlayer {
  id: string
  slug: string
  full_name: string
  image_url: string | null
  role: string | null
  nationality: string | null
  jersey_number: number | null
  batting_style: string | null
  bowling_style: string | null
  is_captain: boolean
  is_wicketkeeper: boolean
}

interface Season {
  season_id: string
  label: string
  is_current: boolean
}

const filters = [
  { key: "all", label: "All" },
  { key: "Batter", label: "Batter" },
  { key: "Bowler", label: "Bowler" },
  { key: "All-rounder", label: "All-Rounder" },
] as const

type FilterKey = (typeof filters)[number]["key"]

const roleOrder = ["Batter", "Bowler", "All-rounder", "Wicket-keeper", "Unknown"]

function getRoleLabel(role: string | null): string {
  return role ?? "Unknown"
}

function groupByRole(players: SquadPlayer[]) {
  const groups = new Map<string, SquadPlayer[]>()
  for (const p of players) {
    const role = getRoleLabel(p.role)
    const arr = groups.get(role) ?? []
    arr.push(p)
    groups.set(role, arr)
  }
  return [...groups.entries()].sort(
    (a, b) => roleOrder.indexOf(a[0]) - roleOrder.indexOf(b[0])
  )
}

interface SquadFilterProps {
  seasons: Season[]
  squadsBySeason: Record<string, SquadPlayer[]>
}

export function SquadFilter({ seasons, squadsBySeason }: SquadFilterProps) {
  const defaultSeason =
    seasons.find((s) => s.is_current)?.season_id ?? seasons[0]?.season_id ?? ""
  const [selectedSeason, setSelectedSeason] = useState(defaultSeason)
  const [active, setActive] = useState<FilterKey>("all")

  const squad = squadsBySeason[selectedSeason] ?? []

  const filtered =
    active === "all"
      ? squad
      : squad.filter((p) => p.role === active)

  const grouped = groupByRole(filtered)
  const count = filtered.length

  const currentSeasonLabel =
    seasons.find((s) => s.season_id === selectedSeason)?.label ?? ""

  if (seasons.length === 0) {
    return (
      <EmptyState
        className="py-16"
        icon={<Users />}
        title="No players available"
        description="Squad information will appear here when available."
      />
    )
  }

  return (
    <>
      {/* Header: Squad title + season selector */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-body font-bold uppercase tracking-wider text-text-muted">Squad</h2>
        <div className="relative">
          <select
            value={selectedSeason}
            onChange={(e) => {
              setSelectedSeason(e.target.value)
              setActive("all")
            }}
            className={cn(
              "appearance-none cursor-pointer rounded-full border border-border bg-surface py-1 pl-3 pr-7 text-xs font-semibold tabular-nums text-text-primary transition-colors hover:bg-surface-hover",
              focusRing
            )}
          >
            {seasons.map((s) => (
              <option key={s.season_id} value={s.season_id}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3 -translate-y-1/2 text-text-muted" />
        </div>
      </div>

      {/* Role filter buttons */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {filters.map((filter) => {
          const isActive = active === filter.key
          return (
            <button
              key={filter.key}
              type="button"
              onClick={() => setActive(filter.key)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3 py-1 text-sm font-semibold transition-all duration-fast ease-default",
                isActive
                  ? "bg-brand text-white"
                  : "bg-surface border border-border text-text-secondary hover:bg-surface-hover hover:text-text-primary active:scale-95",
                focusRing
              )}
            >
              {filter.label}
            </button>
          )
        })}
      </div>

      {/* Player count */}
      {count > 0 && (
        <div className="mt-3 flex items-center justify-end">
          <span className="rounded-md bg-background-secondary px-2.5 py-1 text-body-sm font-semibold tabular-nums text-text-muted">
            {count} player{count !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Player list */}
      {count === 0 ? (
        <EmptyState
          className="mt-6 py-16"
          icon={<Users />}
          title={active === "all" ? "No players available" : "No players found"}
          description={
            active === "all"
              ? `Squad information for ${currentSeasonLabel} isn't available yet.`
              : `No ${active.toLowerCase()}s in the ${currentSeasonLabel} squad.`
          }
          primaryAction={
            active !== "all" && (
              <button
                type="button"
                onClick={() => setActive("all")}
                className="text-body-sm font-medium text-brand transition-colors hover:text-brand-hover"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="mt-3 space-y-5">
          {grouped.map(([role, players]) => (
            <div key={role}>
              <h3 className="mb-2 text-caption font-bold uppercase tracking-wider text-text-muted">
                {role}s{" "}
                <span className="font-medium">({players.length})</span>
              </h3>
              <div className="overflow-hidden rounded-xl border border-border bg-surface">
                <div className="divide-y divide-border-subtle">
                  {players.map((player) => (
                    <div
                      key={player.id}
                      className="flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-surface-hover"
                    >
                      {player.image_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={player.image_url}
                          alt={player.full_name}
                          className="size-8 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-[10px] font-bold text-text-muted">
                          {player.full_name
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-body-sm font-semibold text-text-primary">
                            {player.full_name}
                          </p>
                          {player.jersey_number != null && (
                            <span className="shrink-0 text-[10px] font-bold tabular-nums text-text-muted">
                              #{player.jersey_number}
                            </span>
                          )}
                          {player.is_captain && (
                            <span className="shrink-0 rounded bg-amber-500/10 px-1 py-px text-[10px] font-semibold text-amber-500">C</span>
                          )}
                          {player.is_wicketkeeper && (
                            <span className="shrink-0 rounded bg-brand/10 px-1 py-px text-[10px] font-semibold text-brand">WK</span>
                          )}
                        </div>
                        <p className="text-[11px] text-text-muted">
                          {[player.batting_style, player.bowling_style].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
