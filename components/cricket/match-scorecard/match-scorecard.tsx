"use client"

import * as React from "react"
import { Calendar, MapPin, Coins, Award } from "lucide-react"
import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Divider } from "@/components/ui/divider"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScorecardTeam {
  name: string
  shortName: string
  logoUrl?: string
  score?: string
  overs?: string
  isWinner?: boolean
}

export interface BatterInnings {
  name: string
  dismissal: string
  runs: number
  balls: number
  fours: number
  sixes: number
  strikeRate: number
  isNotOut?: boolean
}

export interface BowlerInnings {
  name: string
  overs: number
  maidens: number
  runs: number
  wickets: number
  economy: number
}

export interface InningsData {
  label: string
  battingTeam: string
  bowlingTeam: string
  totalScore: string
  totalOvers: string
  batters: BatterInnings[]
  bowlers: BowlerInnings[]
  extras: { total: number; breakdown: string }
  fallOfWickets?: string
}

export interface MatchInfo {
  toss: string
  umpires: string[]
  matchReferee: string
  weather: string
  venue: string
  attendance?: string
}

export interface MatchScorecardProps {
  matchNumber: string
  format: string
  date: string
  time: string
  venue: string
  teamA: ScorecardTeam
  teamB: ScorecardTeam
  result: string
  playerOfMatch: string
  tossInfo: string
  innings: InningsData[]
  matchInfo: MatchInfo
  className?: string
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function TeamScoreBlock({ team }: { team: ScorecardTeam }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-center gap-0.5">
        <TeamLogo
          name={team.name}
          shortName={team.shortName}
          logoUrl={team.logoUrl}
          containerClassName="flex size-10 items-center justify-center overflow-hidden rounded-md border border-border bg-background-secondary md:size-12"
          fallbackClassName="flex size-10 items-center justify-center rounded-md border border-border bg-background-secondary text-body-sm font-semibold text-text-muted md:size-12 md:text-body"
          imgClassName="size-full object-contain p-0.5"
          imgWidth={48}
          imgHeight={48}
          useNextImage
        />
        <span
          className={cn(
            "text-body-sm font-semibold text-text-secondary",
            team.isWinner && "text-text-primary"
          )}
        >
          {team.shortName}
        </span>
      </div>
      {team.score && (
        <div className="flex flex-col items-start">
          <span
            className={cn(
              "text-h4 font-bold tabular-nums text-text-primary sm:text-h3",
              team.isWinner && "text-text-brand"
            )}
          >
            {team.score}
          </span>
          {team.overs && (
            <span className="text-caption tabular-nums text-text-muted">
              ({team.overs} ov)
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function MatchSummarySection({
  matchNumber,
  format,
  date,
  time,
  venue,
  teamA,
  teamB,
  result,
  playerOfMatch,
  tossInfo,
}: Omit<MatchScorecardProps, "innings" | "matchInfo" | "className">) {
  return (
    <Card variant="flat" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-caption font-semibold text-text-secondary">{matchNumber}{date ? ` · ${date}` : ""}</span>
      </div>

      <div className="flex items-center justify-between py-2 md:py-4">
        <TeamScoreBlock team={teamA} />
        <span className="shrink-0 px-2 text-body-sm font-medium text-text-muted sm:px-4">vs</span>
        <TeamScoreBlock team={teamB} />
      </div>

      <div className="rounded-md bg-background-secondary px-3 py-2 text-center">
        <p className="text-body-sm font-medium text-text-primary">{result}</p>
      </div>
    </Card>
  )
}

function BattingTable({ batters, extras, fallOfWickets }: {
  batters: BatterInnings[]
  extras: InningsData["extras"]
  fallOfWickets?: string
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="w-full">
        {/* Header */}
        <div className="flex items-center gap-0 bg-background-secondary px-3 py-2 text-caption font-semibold text-text-muted">
          <span className="min-w-0 flex-1">Batter</span>
          <span className="w-8 shrink-0 text-right">R</span>
          <span className="w-8 shrink-0 text-right">B</span>
          <span className="w-8 shrink-0 text-right">4s</span>
          <span className="w-8 shrink-0 text-right">6s</span>
          <span className="w-12 shrink-0 text-right">SR</span>
        </div>

        {/* Rows */}
        {batters.length === 0 ? (
          <div className="px-3 py-6 text-center text-body-sm text-text-muted">
            No batting data available
          </div>
        ) : (
          batters.map((b) => (
            <div
              key={b.name}
              className={cn(
                "flex items-center gap-0 border-b border-border-subtle px-3 py-2.5",
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-sm font-medium text-text-primary">
                  {b.name}
                  {b.isNotOut && (
                    <span className="ml-0.5 text-text-brand">*</span>
                  )}
                </p>
                <p className="truncate text-caption text-text-muted">
                  {b.dismissal}
                </p>
              </div>
              <span className="w-8 shrink-0 text-right text-body-sm font-semibold tabular-nums text-text-primary">
                {b.runs}
              </span>
              <span className="w-8 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
                {b.balls}
              </span>
              <span className="w-8 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
                {b.fours}
              </span>
              <span className="w-8 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
                {b.sixes}
              </span>
              <span className="w-12 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
                {b.strikeRate.toFixed(1)}
              </span>
            </div>
          ))
        )}

        {/* Extras */}
        <div className="flex items-center gap-0 bg-background-secondary px-3 py-2">
          <span className="min-w-0 flex-1 text-body-sm font-medium text-text-primary">
            Extras
            <span className="ml-2 text-caption text-text-muted">
              {extras.breakdown}
            </span>
          </span>
          <span className="w-8 shrink-0 text-right text-body-sm font-semibold tabular-nums text-text-primary">
            {extras.total}
          </span>
        </div>
      </div>

      {fallOfWickets && (
        <div className="rounded-md bg-background-secondary px-3 py-2">
          <span className="text-overline font-semibold uppercase tracking-wider text-text-muted">
            Fall of wickets:{" "}
          </span>
          <span className="text-caption text-text-secondary">
            {fallOfWickets}
          </span>
        </div>
      )}
    </div>
  )
}

function BowlingTable({ bowlers }: { bowlers: BowlerInnings[] }) {
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center gap-0 bg-background-secondary px-3 py-2 text-caption font-semibold text-text-muted">
        <span className="min-w-0 flex-1">Bowler</span>
        <span className="w-8 shrink-0 text-right">O</span>
        <span className="w-8 shrink-0 text-right">M</span>
        <span className="w-8 shrink-0 text-right">R</span>
        <span className="w-8 shrink-0 text-right">W</span>
        <span className="w-10 shrink-0 text-right">Econ</span>
      </div>

      {bowlers.length === 0 ? (
        <div className="px-3 py-6 text-center text-body-sm text-text-muted">
          No bowling data available
        </div>
      ) : (
        bowlers.map((b) => (
          <div
            key={b.name}
            className="flex items-center gap-0 border-b border-border-subtle px-3 py-2.5"
          >
            <span className="min-w-0 flex-1 truncate text-body-sm font-medium text-text-primary">
              {b.name}
            </span>
            <span className="w-8 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
              {b.overs}
            </span>
            <span className="w-8 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
              {b.maidens}
            </span>
            <span className="w-8 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
              {b.runs}
            </span>
            <span className="w-8 shrink-0 text-right text-body-sm font-semibold tabular-nums text-text-primary">
              {b.wickets}
            </span>
            <span className="w-10 shrink-0 text-right text-body-sm tabular-nums text-text-secondary">
              {b.economy.toFixed(1)}
            </span>
          </div>
        ))
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function MatchScorecard({
  matchNumber,
  format,
  date,
  time,
  venue,
  teamA,
  teamB,
  result,
  playerOfMatch,
  tossInfo,
  innings,
  matchInfo,
  className,
}: MatchScorecardProps) {
  const defaultInning = innings[0]?.label ?? "1st-innings"

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Match Summary */}
      <MatchSummarySection
        matchNumber={matchNumber}
        format={format}
        date={date}
        time={time}
        venue={venue}
        teamA={teamA}
        teamB={teamB}
        result={result}
        playerOfMatch={playerOfMatch}
        tossInfo={tossInfo}
      />

      {/* Innings Tabs */}
      {innings.length > 0 && (
        <div className="flex flex-col gap-0">
          <Tabs defaultValue={defaultInning}>
            <TabsList>
              {innings.map((inn) => (
                <TabsTrigger key={inn.label} value={inn.label}>
                  {inn.battingTeam} — {inn.totalScore}
                </TabsTrigger>
              ))}
            </TabsList>

            {innings.map((inn) => (
              <TabsContent
                key={inn.label}
                value={inn.label}
                className="!mt-0 flex flex-col gap-6 pt-4"
              >
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="text-h4 font-semibold text-text-primary">
                    {inn.battingTeam} innings
                  </h3>
                  <span className="text-body-sm tabular-nums text-text-secondary">
                    {inn.totalScore} ({inn.totalOvers} ov)
                  </span>
                </div>

                <BattingTable
                  batters={inn.batters}
                  extras={inn.extras}
                  fallOfWickets={inn.fallOfWickets}
                />

                <Divider />

                <div className="flex items-baseline gap-2">
                  <h3 className="text-h4 font-semibold text-text-primary">
                    {inn.bowlingTeam} bowling
                  </h3>
                </div>

                <BowlingTable bowlers={inn.bowlers} />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      )}

      {/* Match Information — after scorecard */}
      <Card variant="flat" className="flex flex-col gap-0">
        <h3 className="text-h4 font-semibold text-text-primary">
          Match Information
        </h3>
        <div className="mt-3 flex flex-col divide-y divide-border-subtle">
          <div className="flex items-start gap-3 py-2.5 first:pt-0">
            <Award className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <span className="min-w-[100px] text-caption font-medium text-text-muted">Player of the Match</span>
              <span className="text-body-sm text-text-primary">{playerOfMatch}</span>
            </div>
          </div>
          <div className="flex items-start gap-3 py-2.5">
            <Coins className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <span className="min-w-[100px] text-caption font-medium text-text-muted">Toss</span>
              <span className="text-body-sm text-text-primary">{tossInfo}</span>
            </div>
          </div>
          <div className="flex items-start gap-3 py-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <span className="min-w-[100px] text-caption font-medium text-text-muted">Venue</span>
              <span className="text-body-sm text-text-primary">{venue}</span>
            </div>
          </div>
          <div className="flex items-start gap-3 py-2.5 last:pb-0">
            <Calendar className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <span className="min-w-[100px] text-caption font-medium text-text-muted">Date</span>
              <span className="text-body-sm text-text-primary">{date}{time ? ` · ${time}` : ""}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Standalone innings view (used when layout handles the hero card)
// ---------------------------------------------------------------------------

export function ScorecardInningsView({ innings }: { innings: InningsData[] }) {
  const defaultInning = innings[0]?.label ?? "1st-innings"

  if (innings.length === 0) {
    return (
      <div className="py-8 text-center text-body-sm text-text-muted">
        No scorecard data available yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0">
      <Tabs defaultValue={defaultInning}>
        <TabsList>
          {innings.map((inn) => (
            <TabsTrigger key={inn.label} value={inn.label}>
              {inn.battingTeam} — {inn.totalScore}
            </TabsTrigger>
          ))}
        </TabsList>

        {innings.map((inn) => (
          <TabsContent
            key={inn.label}
            value={inn.label}
            className="!mt-0 flex flex-col gap-6 pt-4"
          >
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="text-h4 font-semibold text-text-primary">
                {inn.battingTeam} innings
              </h3>
              <span className="text-body-sm tabular-nums text-text-secondary">
                {inn.totalScore} ({inn.totalOvers} ov)
              </span>
            </div>

            <BattingTable
              batters={inn.batters}
              extras={inn.extras}
              fallOfWickets={inn.fallOfWickets}
            />

            <Divider />

            <div className="flex items-baseline gap-2">
              <h3 className="text-h4 font-semibold text-text-primary">
                {inn.bowlingTeam} bowling
              </h3>
            </div>

            <BowlingTable bowlers={inn.bowlers} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
