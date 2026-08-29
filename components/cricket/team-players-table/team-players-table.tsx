"use client"

import * as React from "react"
import { Search, ArrowUpDown, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
} from "@/components/ui/table"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PlayerRole = "Batter" | "Bowler" | "All-rounder" | "Wicket-keeper"

export interface TeamPlayer {
  id: string
  name: string
  photoUrl?: string
  role: PlayerRole
  isCaptain?: boolean
  isWicketKeeper?: boolean
  battingStyle: string
  bowlingStyle: string
  nationality: string
  jerseyNumber: number
}

export interface TeamPlayersTableProps {
  players: TeamPlayer[]
  teamName?: string
  loading?: boolean
  className?: string
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ALL_ROLES: PlayerRole[] = ["Batter", "Bowler", "All-rounder", "Wicket-keeper"]

const roleVariant: Record<PlayerRole, "primary" | "danger" | "success" | "warning"> = {
  Batter: "primary",
  Bowler: "danger",
  "All-rounder": "success",
  "Wicket-keeper": "warning",
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function PlayerAvatar({ player }: { player: TeamPlayer }) {
  if (player.photoUrl) {
    return (
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={player.photoUrl}
          alt={player.name}
          className="size-full object-cover"
        />
      </div>
    )
  }

  const initials = player.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-caption font-semibold text-text-muted">
      {initials}
    </div>
  )
}

function RoleFilter({
  selected,
  onChange,
}: {
  selected: PlayerRole | null
  onChange: (role: PlayerRole | null) => void
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Filter by role"
    >
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-pressed={selected === null}
        className={cn(
          "inline-flex h-8 items-center rounded-md px-3 text-body-sm font-medium transition-colors duration-fast ease-default",
          selected === null
            ? "bg-brand text-brand-text"
            : "border border-border bg-transparent text-text-secondary hover:bg-surface-hover"
        )}
      >
        All
      </button>
      {ALL_ROLES.map((role) => (
        <button
          key={role}
          type="button"
          onClick={() => onChange(selected === role ? null : role)}
          aria-pressed={selected === role}
          className={cn(
            "inline-flex h-8 items-center rounded-md px-3 text-body-sm font-medium transition-colors duration-fast ease-default",
            selected === role
              ? "bg-brand text-brand-text"
              : "border border-border bg-transparent text-text-secondary hover:bg-surface-hover"
          )}
        >
          {role}
        </button>
      ))}
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <Card variant="flat" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-10 w-full sm:max-w-xs" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-md" />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-0">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 border-b border-border-subtle py-3 last:border-b-0">
            <Skeleton variant="avatar" className="size-9" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="hidden h-3.5 w-16 sm:block" />
            <Skeleton className="hidden h-3.5 w-16 md:block" />
            <Skeleton className="h-3.5 w-8" />
          </div>
        ))}
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function TeamPlayersTable({
  players,
  teamName,
  loading = false,
  className,
}: TeamPlayersTableProps) {
  const [search, setSearch] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState<PlayerRole | null>(null)
  const [sortAsc, setSortAsc] = React.useState(true)

  if (loading) {
    return <LoadingSkeleton />
  }

  const filtered = players
    .filter((p) => {
      if (roleFilter && p.role !== roleFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.nationality.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      const cmp = a.name.localeCompare(b.name)
      return sortAsc ? cmp : -cmp
    })

  return (
    <Card variant="flat" className={cn("flex flex-col gap-4 !p-0", className)}>
      {/* Controls */}
      <div className="flex flex-col gap-3 px-4 pt-4 sm:flex-row sm:items-center sm:justify-between md:px-5 md:pt-5">
        <Input
          placeholder="Search players..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefix={<Search className="size-4" />}
          size="md"
          wrapperClassName="sm:max-w-xs"
          aria-label="Search players"
        />
        <RoleFilter selected={roleFilter} onChange={setRoleFilter} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table containerClassName="border-0 rounded-none border-t">
          <TableHeader>
            <TableRow className="!bg-background-secondary hover:!bg-background-secondary">
              <TableHead className="min-w-[200px]">
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 hover:text-text-primary"
                  aria-label={`Sort by name ${sortAsc ? "descending" : "ascending"}`}
                >
                  Player
                  <ArrowUpDown className="size-3.5" aria-hidden="true" />
                </button>
              </TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="hidden sm:table-cell">Batting</TableHead>
              <TableHead className="hidden md:table-cell">Bowling</TableHead>
              <TableHead className="hidden lg:table-cell">Nationality</TableHead>
              <TableHead align="center">#</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={6}
                message={
                  search || roleFilter
                    ? `No players match "${search || roleFilter}"`
                    : `No players in ${teamName ?? "this team"}`
                }
              />
            ) : (
              filtered.map((player) => (
                <TableRow key={player.id}>
                  {/* Player name + photo */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <PlayerAvatar player={player} />
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-body-sm font-medium text-text-primary">
                            {player.name}
                          </span>
                          {player.isCaptain && (
                            <Badge variant="primary" className="!h-4 !px-1.5 !text-[10px]">
                              C
                            </Badge>
                          )}
                          {player.isWicketKeeper && (
                            <Badge variant="warning" className="!h-4 !px-1.5 !text-[10px]">
                              WK
                            </Badge>
                          )}
                        </div>
                        {/* Mobile-only role + batting */}
                        <span className="text-caption text-text-muted sm:hidden">
                          {player.role} · {player.battingStyle}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Role */}
                  <TableCell>
                    <Badge variant={roleVariant[player.role]}>
                      {player.role}
                    </Badge>
                  </TableCell>

                  {/* Batting Style */}
                  <TableCell className="hidden text-text-secondary sm:table-cell">
                    {player.battingStyle}
                  </TableCell>

                  {/* Bowling Style */}
                  <TableCell className="hidden text-text-secondary md:table-cell">
                    {player.bowlingStyle || "—"}
                  </TableCell>

                  {/* Nationality */}
                  <TableCell className="hidden text-text-secondary lg:table-cell">
                    {player.nationality}
                  </TableCell>

                  {/* Jersey Number */}
                  <TableCell align="center">
                    <span className="inline-flex size-7 items-center justify-center rounded-md bg-background-secondary text-caption font-semibold tabular-nums text-text-primary">
                      {player.jerseyNumber}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer count */}
      {filtered.length > 0 && (
        <div className="flex items-center gap-2 px-4 pb-4 md:px-5 md:pb-5">
          <Users className="size-4 text-text-muted" aria-hidden="true" />
          <span className="text-caption text-text-muted">
            {filtered.length} of {players.length} player{players.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}
    </Card>
  )
}
