/**
 * Generate batting and bowling scorecard entries from ball-by-ball deliveries.
 *
 * Usage:
 *   npx tsx lib/ingestion/generate-scorecards.ts [--dry-run] [--match-id <uuid>]
 *
 * Without --match-id, processes ALL completed matches that have deliveries.
 * Idempotent — uses upsert on (innings_id, player_id).
 *
 * Cricket scoring rules applied:
 *   - Wides do NOT count as balls faced by batter
 *   - No-balls DO count as balls faced (batter faces a no-ball)
 *   - Byes/leg-byes do NOT count as batter runs
 *   - Run-outs are NOT credited to the bowler as wickets
 *   - Retired hurt / retired not out are NOT bowler wickets
 *   - Obstructing the field / timed out are NOT bowler wickets
 */

import {
  type AnySupabase,
  loadEnv,
  getSupabase,
  mapDismissal,
  isBowlerCreditDismissal,
  EntityCache,
  log,
} from "./shared"

interface DeliveryRow {
  innings_id: string
  batter_id: string
  bowler_id: string
  non_striker_id: string
  batter_runs: number
  extras_runs: number
  total_runs: number
  non_boundary: boolean | null
  extras: Record<string, number> | null
  wickets: Array<{
    kind: string
    player_out: string
    fielders?: Array<{ name: string; substitute?: boolean }>
  }> | null
}

// ─── Batting scorecard ──────────────────────────────────────────────────

interface BatterAccum {
  playerId: string
  runs: number
  ballsFaced: number
  fours: number
  sixes: number
  isNotOut: boolean
  dismissalType: string | null
  dismissalBowlerId: string | null
  dismissalFielderId: string | null
  battingPosition: number
}

interface BowlerAccum {
  playerId: string
  ballsBowled: number // legal deliveries
  runsConceded: number
  wickets: number
  maidens: number
  wides: number
  noBalls: number
  overDetails: Map<number, { runs: number; wickets: number; legalBalls: number }>
}

async function generateForInnings(
  db: AnySupabase,
  cache: EntityCache,
  inningsId: string,
  dryRun: boolean,
  matchBpo?: number,
): Promise<{ battingCount: number; bowlingCount: number }> {
  // Fetch deliveries for this innings
  const { data: deliveries, error } = await db
    .from("deliveries")
    .select("innings_id, batter_id, bowler_id, non_striker_id, batter_runs, extras_runs, total_runs, non_boundary, extras, wickets")
    .eq("innings_id", inningsId)
    .order("over_number")
    .order("delivery_number")

  if (error) throw new Error(`Fetch deliveries: ${error.message}`)
  if (!deliveries || deliveries.length === 0) return { battingCount: 0, bowlingCount: 0 }

  const dels = deliveries as DeliveryRow[]

  // ── Batting accumulation ──

  const batters = new Map<string, BatterAccum>()
  let positionCounter = 0

  function getOrCreateBatter(playerId: string): BatterAccum {
    let b = batters.get(playerId)
    if (!b) {
      positionCounter++
      b = {
        playerId,
        runs: 0, ballsFaced: 0, fours: 0, sixes: 0,
        isNotOut: true,
        dismissalType: null, dismissalBowlerId: null, dismissalFielderId: null,
        battingPosition: positionCounter,
      }
      batters.set(playerId, b)
    }
    return b
  }

  // ── Bowling accumulation ──

  const bowlers = new Map<string, BowlerAccum>()

  function getOrCreateBowler(playerId: string): BowlerAccum {
    let b = bowlers.get(playerId)
    if (!b) {
      b = {
        playerId,
        ballsBowled: 0, runsConceded: 0, wickets: 0, maidens: 0,
        wides: 0, noBalls: 0,
        overDetails: new Map(),
      }
      bowlers.set(playerId, b)
    }
    return b
  }

  // ── Process each delivery ──

  for (const del of dels) {
    const extras = del.extras ?? {}
    const isWide = (extras.wides ?? 0) > 0
    const isNoBall = (extras.noballs ?? 0) > 0

    // Batter stats
    const batter = getOrCreateBatter(del.batter_id)
    batter.runs += del.batter_runs

    // Balls faced: wides don't count, everything else does
    if (!isWide) {
      batter.ballsFaced++
    }

    // Boundaries — only count if not flagged as non_boundary (e.g. overthrows)
    if (del.batter_runs === 4 && !del.non_boundary) batter.fours++
    if (del.batter_runs === 6 && !del.non_boundary) batter.sixes++

    // Also register non-striker so they appear in the scorecard
    getOrCreateBatter(del.non_striker_id)

    // Bowler stats
    const bowler = getOrCreateBowler(del.bowler_id)

    // Runs conceded: batter runs + wides + no-balls (but NOT byes/leg-byes)
    const byeRuns = (extras.byes ?? 0) + (extras.legbyes ?? 0)
    const conceded = del.total_runs - byeRuns
    bowler.runsConceded += conceded

    // Legal delivery for bowler: not wide, not no-ball
    if (!isWide && !isNoBall) {
      bowler.ballsBowled++
    }

    if (isWide) bowler.wides += extras.wides ?? 0
    if (isNoBall) bowler.noBalls += extras.noballs ?? 0

    // Wickets
    for (const w of del.wickets ?? []) {
      const dismissedId = findDismissedPlayerId(w.player_out, del, cache)
      if (dismissedId) {
        const dismissed = getOrCreateBatter(dismissedId)
        const mappedDismissal = mapDismissal(w.kind)
        if (mappedDismissal) {
          dismissed.isNotOut = false
          dismissed.dismissalType = mappedDismissal

          if (isBowlerCreditDismissal(w.kind)) {
            dismissed.dismissalBowlerId = del.bowler_id
            bowler.wickets++
          }

          if (w.fielders?.[0]) {
            const fielder = cache.resolvePlayer(w.fielders[0].name)
            if (fielder) dismissed.dismissalFielderId = fielder.id
          }
        }
      }
    }
  }

  // ── Maiden overs calculation ──
  // Re-fetch with over_number for maiden calculation
  const { data: overDels } = await db
    .from("deliveries")
    .select("bowler_id, over_number, total_runs, extras")
    .eq("innings_id", inningsId)
    .order("over_number")
    .order("delivery_number")

  if (overDels) {
    // Group by bowler + over
    const bowlerOvers = new Map<string, Map<number, { runs: number; legalBalls: number }>>()
    for (const d of overDels as Array<{ bowler_id: string; over_number: number; total_runs: number; extras: Record<string, number> | null }>) {
      const extras = d.extras ?? {}
      const byeRuns = (extras.byes ?? 0) + (extras.legbyes ?? 0)
      const conceded = d.total_runs - byeRuns
      const isWide = (extras.wides ?? 0) > 0
      const isNoBall = (extras.noballs ?? 0) > 0

      if (!bowlerOvers.has(d.bowler_id)) bowlerOvers.set(d.bowler_id, new Map())
      const overs = bowlerOvers.get(d.bowler_id)!
      if (!overs.has(d.over_number)) overs.set(d.over_number, { runs: 0, legalBalls: 0 })
      const ov = overs.get(d.over_number)!
      ov.runs += conceded
      if (!isWide && !isNoBall) ov.legalBalls++
    }

    for (const [bowlerId, overs] of bowlerOvers) {
      const b = bowlers.get(bowlerId)
      if (!b) continue
      let maidens = 0
      for (const [, ov] of overs) {
        if (ov.legalBalls >= (matchBpo ?? 6) && ov.runs === 0) maidens++
      }
      b.maidens = maidens
    }
  }

  // ── Write batting entries ──

  const battingRows = [...batters.values()]
    .filter((b) => b.ballsFaced > 0 || b.runs > 0 || !b.isNotOut)
    .sort((a, b) => a.battingPosition - b.battingPosition)
    .map((b) => ({
      innings_id: inningsId,
      player_id: b.playerId,
      batting_position: b.battingPosition,
      runs: b.runs,
      balls_faced: b.ballsFaced,
      fours: b.fours,
      sixes: b.sixes,
      is_not_out: b.isNotOut,
      dismissal_type: b.dismissalType,
      dismissal_bowler_id: b.dismissalBowlerId,
      dismissal_fielder_id: b.dismissalFielderId,
    }))

  if (battingRows.length > 0 && !dryRun) {
    const { error: batErr } = await db
      .from("innings_batting_entries")
      .upsert(battingRows, { onConflict: "innings_id,player_id", ignoreDuplicates: false })
    if (batErr) log.error(`Batting entries: ${batErr.message}`)
  }

  // ── Write bowling entries ──

  const bowlingRows = [...bowlers.values()]
    .filter((b) => b.ballsBowled > 0 || b.runsConceded > 0)
    .map((b) => ({
      innings_id: inningsId,
      player_id: b.playerId,
      balls_bowled: b.ballsBowled,
      maidens: b.maidens,
      runs_conceded: b.runsConceded,
      wickets: b.wickets,
      balls_per_over: matchBpo ?? 6,
    }))

  if (bowlingRows.length > 0 && !dryRun) {
    const { error: bowlErr } = await db
      .from("innings_bowling_entries")
      .upsert(bowlingRows, { onConflict: "innings_id,player_id", ignoreDuplicates: false })
    if (bowlErr) log.error(`Bowling entries: ${bowlErr.message}`)
  }

  return { battingCount: battingRows.length, bowlingCount: bowlingRows.length }
}

function findDismissedPlayerId(
  playerOutName: string,
  del: DeliveryRow,
  cache: EntityCache,
): string | null {
  // The player_out name from Cricsheet needs to be resolved to a UUID.
  // First check if it matches batter or non-striker (common case).
  const resolved = cache.resolvePlayer(playerOutName)
  if (resolved) return resolved.id

  // Fallback: it's often the batter on strike for bowled/caught/lbw
  // or the non-striker for run-outs. Return batter as fallback.
  return del.batter_id
}

// ─── Main ────────────────────────────────────────────────────────────────

async function main() {
  loadEnv()
  const args = process.argv.slice(2)
  const dryRun = args.includes("--dry-run")
  const matchIdIdx = args.indexOf("--match-id")
  const specificMatchId = matchIdIdx >= 0 ? args[matchIdIdx + 1] : null

  const db = getSupabase()
  const cache = new EntityCache()
  await cache.loadAll(db)

  log.section(`Generate Scorecards${dryRun ? " [DRY RUN]" : ""}`)

  // Find innings that have deliveries (paginate past Supabase 1000-row default)
  const allInnings: Array<{ id: string; match_id: string; innings_number: number; balls_per_over: number | null }> = []
  const PAGE = 1000
  let from = 0
  while (true) {
    let query = db
      .from("innings")
      .select("id, match_id, innings_number, balls_per_over")
    if (specificMatchId) {
      query = query.eq("match_id", specificMatchId)
    }
    const { data, error: innErr } = await query
      .order("match_id")
      .order("innings_number")
      .range(from, from + PAGE - 1)
    if (innErr) {
      log.error(`Fetch innings: ${innErr.message}`)
      process.exit(1)
    }
    if (!data || data.length === 0) break
    allInnings.push(...data)
    if (data.length < PAGE) break
    from += PAGE
  }
  const inningsRows = allInnings

  let totalBatting = 0
  let totalBowling = 0
  let processedInnings = 0

  for (const inn of inningsRows ?? []) {
    // Check if this innings has deliveries
    const { count } = await db
      .from("deliveries")
      .select("id", { count: "exact", head: true })
      .eq("innings_id", inn.id)

    if (!count || count === 0) continue

    log.info(`Innings ${inn.innings_number} of match ${inn.match_id} (${count} deliveries)`)

    const { battingCount, bowlingCount } = await generateForInnings(db, cache, inn.id, dryRun, inn.balls_per_over ?? 6)
    totalBatting += battingCount
    totalBowling += bowlingCount
    processedInnings++
  }

  log.section("SCORECARD GENERATION SUMMARY")
  console.log(`  Innings processed:  ${processedInnings}`)
  console.log(`  Batting entries:    ${totalBatting}`)
  console.log(`  Bowling entries:    ${totalBowling}`)
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
