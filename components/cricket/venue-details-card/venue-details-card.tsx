import * as React from "react"
import Image from "next/image"
import {
  MapPin,
  Calendar,
  Users,
  Lightbulb,
  Navigation,
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  Trophy,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Divider } from "@/components/ui/divider"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface VenueRecord {
  score: string
  team: string
  opponent: string
  date: string
}

export interface VenueDetailsCardProps {
  name: string
  city: string
  country: string
  imageUrl?: string
  capacity: string
  established: number
  ends: [string, string]
  floodlights: boolean
  avgFirstInningsScore: number
  avgSecondInningsScore: number
  highestScore: VenueRecord
  lowestScore: VenueRecord
  highestChase?: VenueRecord
  className?: string
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <Icon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
      <span className="min-w-[90px] text-caption font-medium text-text-muted">
        {label}
      </span>
      <span className="text-body-sm font-medium text-text-primary">{value}</span>
    </div>
  )
}

function RecordRow({
  icon: Icon,
  label,
  record,
  iconColor,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  record: VenueRecord
  iconColor?: string
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-background-secondary p-3">
      <div className="flex items-center gap-2">
        <Icon
          className={cn("size-4 shrink-0", iconColor ?? "text-text-muted")}
          aria-hidden="true"
        />
        <span className="text-overline font-semibold uppercase tracking-wider text-text-muted">
          {label}
        </span>
      </div>
      <span className="text-h3 font-bold tabular-nums text-text-primary">
        {record.score}
      </span>
      <span className="text-caption text-text-secondary">
        {record.team} vs {record.opponent}
      </span>
      <span className="text-caption text-text-muted">{record.date}</span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function VenueDetailsCard({
  name,
  city,
  country,
  imageUrl,
  capacity,
  established,
  ends,
  floodlights,
  avgFirstInningsScore,
  avgSecondInningsScore,
  highestScore,
  lowestScore,
  highestChase,
  className,
}: VenueDetailsCardProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Hero image + name */}
      <Card variant="flat" className="overflow-hidden !p-0">
        <div className="relative aspect-video w-full bg-background-secondary">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={`${name}, ${city}`}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <MapPin className="size-12 text-text-muted" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="text-h2 font-bold text-text-primary">{name}</h2>
              <div className="flex items-center gap-1.5 text-body-sm text-text-secondary">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {city}, {country}
                </span>
              </div>
            </div>
            {floodlights && (
              <Badge variant="success">
                <Lightbulb className="mr-1 size-3" aria-hidden="true" />
                Floodlights
              </Badge>
            )}
          </div>

          <Divider />

          {/* Venue info rows */}
          <div className="flex flex-col divide-y divide-border-subtle">
            <InfoRow icon={Users} label="Capacity" value={capacity} />
            <InfoRow icon={Calendar} label="Established" value={established} />
            <InfoRow
              icon={Navigation}
              label="Ends"
              value={
                <span className="flex items-center gap-1.5">
                  <Badge variant="primary">{ends[0]}</Badge>
                  <span className="text-text-muted">&</span>
                  <Badge variant="primary">{ends[1]}</Badge>
                </span>
              }
            />
          </div>
        </div>
      </Card>

      {/* Quick stats grid */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card variant="flat" className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-text-success" aria-hidden="true" />
            <span className="text-overline font-semibold uppercase tracking-wider text-text-muted">
              Avg 1st innings
            </span>
          </div>
          <span className="text-stat-number font-bold tabular-nums text-text-primary">
            {avgFirstInningsScore}
          </span>
        </Card>

        <Card variant="flat" className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <TrendingDown className="size-4 text-text-brand" aria-hidden="true" />
            <span className="text-overline font-semibold uppercase tracking-wider text-text-muted">
              Avg 2nd innings
            </span>
          </div>
          <span className="text-stat-number font-bold tabular-nums text-text-primary">
            {avgSecondInningsScore}
          </span>
        </Card>

        <Card variant="flat" className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-text-warning" aria-hidden="true" />
            <span className="text-overline font-semibold uppercase tracking-wider text-text-muted">
              1st inn advantage
            </span>
          </div>
          <span className="text-stat-number font-bold tabular-nums text-text-primary">
            {avgFirstInningsScore - avgSecondInningsScore > 0 ? "+" : ""}
            {avgFirstInningsScore - avgSecondInningsScore}
          </span>
        </Card>

        <Card variant="flat" className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Target className="size-4 text-text-danger" aria-hidden="true" />
            <span className="text-overline font-semibold uppercase tracking-wider text-text-muted">
              Chase success
            </span>
          </div>
          <span className="text-stat-number font-bold tabular-nums text-text-primary">
            {highestChase ? highestChase.score : "—"}
          </span>
        </Card>
      </div>

      {/* Records */}
      <Card variant="flat" className="flex flex-col gap-4">
        <h3 className="text-h4 font-semibold text-text-primary">
          Venue records
        </h3>
        <div
          className={cn(
            "grid gap-3",
            highestChase ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
          )}
        >
          <RecordRow
            icon={TrendingUp}
            label="Highest score"
            record={highestScore}
            iconColor="text-text-success"
          />
          <RecordRow
            icon={TrendingDown}
            label="Lowest score"
            record={lowestScore}
            iconColor="text-text-danger"
          />
          {highestChase && (
            <RecordRow
              icon={Trophy}
              label="Highest chase"
              record={highestChase}
              iconColor="text-text-brand"
            />
          )}
        </div>
      </Card>
    </div>
  )
}
