/**
 * Cricsheet JSON → Supabase full ingestion pipeline.
 *
 * Processes Cricsheet JSON files end-to-end:
 *   Phase 1: Venues      — upsert from info.venue + info.city
 *   Phase 2: Teams       — upsert from info.teams, match or create
 *   Phase 3: Players     — upsert from info.players + info.registry
 *   Phase 4: Leagues     — upsert from info.event.name
 *   Phase 5: Seasons     — upsert from info.season + league
 *   Phase 6: Season teams / squads
 *   Phase 7: Matches     — upsert with officials, toss, result, slug
 *   Phase 8: Innings     — create from Cricsheet innings[]
 *   Phase 9: Match players (Playing XI)
 *   Phase 10: Deliveries — ball-by-ball
 *
 * Usage:
 *   npx tsx lib/ingestion/ingest-cricsheet.ts ./data/*.json [--dry-run]
 *
 * Idempotent — safe to re-run. Uses upsert on all unique constraints.
 */

import * as path from "node:path"
import {
  type AnySupabase,
  type CricsheetJSON,
  type PlayerIdentityConflict,
  loadEnv,
  getSupabase,
  readCricsheetFile,
  resolveFiles,
  slugify,
  deriveMatchSlug,
  mapFormat,
  inferCompetitionType,
  EntityCache,
  log,
} from "./shared"
import { seasonUrlSlug } from "../season-utils"

// ─── Counters ────────────────────────────────────────────────────────────

interface PipelineCounters {
  filesProcessed: number
  filesSkipped: number
  filesFailed: number
  venuesUpserted: number
  teamsUpserted: number
  playersUpserted: number
  leaguesUpserted: number
  seasonsUpserted: number
  seasonTeamsUpserted: number
  seasonSquadsUpserted: number
  matchesUpserted: number
  inningsUpserted: number
  matchPlayersUpserted: number
  deliveriesUpserted: number
  identityConflicts: PlayerIdentityConflict[]
  unmatchedTeams: string[]
  unmatchedPlayers: string[]
  unmatchedVenues: string[]
  errors: string[]
}

function newCounters(): PipelineCounters {
  return {
    filesProcessed: 0, filesSkipped: 0, filesFailed: 0,
    venuesUpserted: 0, teamsUpserted: 0, playersUpserted: 0,
    leaguesUpserted: 0, seasonsUpserted: 0,
    seasonTeamsUpserted: 0, seasonSquadsUpserted: 0,
    matchesUpserted: 0, inningsUpserted: 0,
    matchPlayersUpserted: 0, deliveriesUpserted: 0,
    identityConflicts: [],
    unmatchedTeams: [], unmatchedPlayers: [], unmatchedVenues: [],
    errors: [],
  }
}

// ─── Pass 1: Collect & upsert reference data ────────────────────────────

interface CollectedData {
  venues: Map<string, { name: string; city: string | null; country: string | null }>
  teams: Set<string>
  players: Map<string, { batting_style?: string; bowling_style?: string }>
  registry: Map<string, number>
  leagues: Map<string, { name: string; format: string; competitionType: string }>
  seasonKeys: Map<string, { leagueName: string; season: string }>
  seasonTeams: Map<string, Set<string>>
  seasonSquads: Map<string, Map<string, string[]>>
}

function collectReferenceData(files: CricsheetJSON[]): CollectedData {
  const data: CollectedData = {
    venues: new Map(),
    teams: new Set(),
    players: new Map(),
    registry: new Map(),
    leagues: new Map(),
    seasonKeys: new Map(),
    seasonTeams: new Map(),
    seasonSquads: new Map(),
  }

  for (const file of files) {
    const info = file.info

    // Venue
    if (info.venue) {
      const existing = data.venues.get(info.venue)
      data.venues.set(info.venue, {
        name: info.venue,
        city: existing?.city ?? info.city ?? null,
        country: existing?.country ?? (info as Record<string, unknown>).country as string ?? null,
      })
    }

    // Teams
    for (const t of info.teams ?? []) data.teams.add(t)

    // Players (from info.players and delivery data)
    if (info.players) {
      for (const names of Object.values(info.players)) {
        for (const name of names) {
          if (!data.players.has(name)) data.players.set(name, {})
        }
      }
    }
    // Also collect from innings deliveries (catches names not in info.players)
    for (const inn of file.innings ?? []) {
      for (const over of inn.overs ?? []) {
        for (const del of over.deliveries) {
          if (!data.players.has(del.batter)) data.players.set(del.batter, {})
          if (!data.players.has(del.bowler)) data.players.set(del.bowler, {})
          if (!data.players.has(del.non_striker)) data.players.set(del.non_striker, {})
          for (const w of del.wickets ?? []) {
            if (!data.players.has(w.player_out)) data.players.set(w.player_out, {})
            for (const f of w.fielders ?? []) {
              if (!data.players.has(f.name)) data.players.set(f.name, {})
            }
          }
        }
      }
    }

    // Registry IDs (Cricsheet unique player identifiers)
    if (info.registry?.people) {
      for (const [name, entry] of Object.entries(info.registry.people)) {
        if (entry.unique_id != null) {
          data.registry.set(name, entry.unique_id)
        }
      }
    }

    // League
    const eventName = info.event?.name
    if (eventName) {
      data.leagues.set(eventName, {
        name: eventName,
        format: mapFormat(info.match_type, (info as Record<string, unknown>).balls_per_over as number | undefined),
        competitionType: inferCompetitionType(eventName),
      })
    }

    // Season
    if (eventName && info.season) {
      const seasonKey = `${eventName}::${info.season}`
      data.seasonKeys.set(seasonKey, { leagueName: eventName, season: String(info.season) })

      // Season teams
      if (!data.seasonTeams.has(seasonKey)) data.seasonTeams.set(seasonKey, new Set())
      for (const t of info.teams ?? []) data.seasonTeams.get(seasonKey)!.add(t)

      // Season squads
      if (info.players) {
        if (!data.seasonSquads.has(seasonKey)) data.seasonSquads.set(seasonKey, new Map())
        const squads = data.seasonSquads.get(seasonKey)!
        for (const [teamName, playerNames] of Object.entries(info.players)) {
          if (!squads.has(teamName)) squads.set(teamName, [])
          const existing = squads.get(teamName)!
          for (const name of playerNames) {
            if (!existing.includes(name)) existing.push(name)
          }
        }
      }
    }
  }

  return data
}

// ─── Phase 1: Venues ────────────────────────────────────────────────────

async function upsertVenues(
  db: AnySupabase, cache: EntityCache,
  venues: Map<string, { name: string; city: string | null; country: string | null }>,
  cliCountry: string,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  log.section("Phase 1: Venues")

  for (const [, v] of venues) {
    const existing = cache.resolveVenue(v.name)
    if (existing) {
      log.info(`Venue exists: "${v.name}" → ${existing.slug}`)
      continue
    }

    const slug = slugify(v.name)
    if (dryRun) {
      log.info(`[DRY] Would create venue: "${v.name}" (${slug})`)
      counters.venuesUpserted++
      continue
    }

    const venueCountry = v.country ?? cliCountry
    const row: Record<string, unknown> = { slug, name: v.name, city: v.city, country: venueCountry }

    const { data, error } = await db
      .from("venues")
      .upsert(row, { onConflict: "slug" })
      .select("id, slug, name")
      .single()

    if (error) {
      log.error(`Venue upsert failed for "${v.name}": ${error.message}`)
      counters.unmatchedVenues.push(v.name)
      continue
    }

    cache.registerVenue(data)
    counters.venuesUpserted++
    log.ok(`Venue created: "${v.name}" → ${slug}`)
  }
}

// ─── Phase 2: Teams ─────────────────────────────────────────────────────

async function upsertTeams(
  db: AnySupabase, cache: EntityCache,
  teamNames: Set<string>,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  log.section("Phase 2: Teams")

  for (const name of teamNames) {
    const existing = cache.resolveTeam(name)
    if (existing) {
      // Register under the Cricsheet name too for later lookups
      cache.registerTeam({ ...existing, name: existing.name })
      log.info(`Team matched: "${name}" → ${existing.slug} (${existing.short_name})`)
      continue
    }

    const slug = slugify(name)
    const short = name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 4)

    if (dryRun) {
      log.info(`[DRY] Would create team: "${name}" (${slug}, ${short})`)
      counters.teamsUpserted++
      continue
    }

    const { data, error } = await db
      .from("teams")
      .upsert({ slug, name, short_name: short }, { onConflict: "slug" })
      .select("id, slug, name, short_name")
      .single()

    if (error) {
      log.error(`Team upsert failed for "${name}": ${error.message}`)
      counters.unmatchedTeams.push(name)
      continue
    }

    cache.registerTeam(data)
    counters.teamsUpserted++
    log.ok(`Team created: "${name}" → ${slug} (${data.short_name})`)
  }
}

// ─── Phase 3: Players ───────────────────────────────────────────────────

async function upsertPlayers(
  db: AnySupabase, cache: EntityCache,
  players: Map<string, { batting_style?: string; bowling_style?: string }>,
  registry: Map<string, number>,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  log.section("Phase 3: Players")

  const batchSize = 100
  const toCreate: Array<{ slug: string; full_name: string; cricsheet_id?: number }> = []

  for (const [name] of players) {
    const cricsheetId = registry.get(name)

    const { player: existing, conflict } = cache.resolvePlayerSafe(name, cricsheetId)

    if (conflict) {
      counters.identityConflicts.push(conflict)
      log.warn(`Identity conflict: "${name}" (cricsheet_id=${cricsheetId}) vs DB player "${conflict.existingPlayerName}" (id=${conflict.existingPlayerId}, cricsheet_id=${conflict.existingCricsheetId}) — type: ${conflict.type}`)
      continue
    }

    if (existing) {
      if (cricsheetId && !existing.cricsheet_id) {
        if (!dryRun) {
          await db.from("players").update({ cricsheet_id: cricsheetId }).eq("id", existing.id)
        }
        existing.cricsheet_id = cricsheetId
        cache.registerPlayer(existing)
      }
      continue
    }

    const row: { slug: string; full_name: string; cricsheet_id?: number } = {
      slug: slugify(name), full_name: name,
    }
    if (cricsheetId) row.cricsheet_id = cricsheetId
    toCreate.push(row)
  }

  if (toCreate.length === 0) {
    log.info(`All ${players.size} players already exist`)
    return
  }

  log.info(`${players.size - toCreate.length} players matched, ${toCreate.length} to create`)

  if (dryRun) {
    counters.playersUpserted += toCreate.length
    log.info(`[DRY] Would create ${toCreate.length} players`)
    return
  }

  // Handle slug collisions by appending a counter
  const slugCounts = new Map<string, number>()
  for (const p of toCreate) {
    const count = slugCounts.get(p.slug) ?? 0
    if (count > 0) p.slug = `${p.slug}-${count + 1}`
    slugCounts.set(p.slug, count + 1)
  }

  for (let i = 0; i < toCreate.length; i += batchSize) {
    const batch = toCreate.slice(i, i + batchSize)
    const { data, error } = await db
      .from("players")
      .upsert(batch, { onConflict: "slug", ignoreDuplicates: true })
      .select("id, slug, full_name, cricsheet_id")

    if (error) {
      log.error(`Player batch upsert failed: ${error.message}`)
      for (const p of batch) counters.unmatchedPlayers.push(p.full_name)
      continue
    }

    for (const row of data ?? []) {
      cache.registerPlayer(row)
      counters.playersUpserted++
    }
  }

  // Re-load players that were inserted via ignoreDuplicates (slug collision)
  const stillMissing = toCreate.filter((p) => !cache.resolvePlayer(p.full_name))
  if (stillMissing.length > 0) {
    const { data } = await db
      .from("players")
      .select("id, slug, full_name, cricsheet_id")
      .in("full_name", stillMissing.map((p) => p.full_name))

    for (const row of data ?? []) cache.registerPlayer(row)
  }

  log.ok(`${counters.playersUpserted} players created`)
}

// ─── Phase 4: Leagues ───────────────────────────────────────────────────

async function upsertLeagues(
  db: AnySupabase, cache: EntityCache,
  leagues: Map<string, { name: string; format: string; competitionType: string }>,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  log.section("Phase 4: Leagues")

  for (const [, league] of leagues) {
    const existing = cache.resolveLeague(league.name)
    if (existing) {
      log.info(`League exists: "${league.name}" → ${existing.slug}`)
      continue
    }

    const slug = slugify(league.name)
    const shortWords = league.name.split(/\s+/)
    const short = shortWords.length >= 2
      ? shortWords.map((w) => w[0]).join("").toUpperCase()
      : league.name.toUpperCase().slice(0, 4)

    if (dryRun) {
      log.info(`[DRY] Would create league: "${league.name}" (${slug})`)
      counters.leaguesUpserted++
      continue
    }

    const { data, error } = await db
      .from("leagues")
      .upsert({
        slug,
        name: league.name,
        short_name: short,
        format: league.format,
        competition_type: league.competitionType,
      }, { onConflict: "slug" })
      .select("id, slug, name, short_name")
      .single()

    if (error) {
      log.error(`League upsert failed: ${error.message}`)
      continue
    }

    cache.registerLeague(data)
    counters.leaguesUpserted++
    log.ok(`League created: "${league.name}" → ${slug}`)
  }
}

// ─── Phase 5: Seasons ───────────────────────────────────────────────────

async function upsertSeasons(
  db: AnySupabase, cache: EntityCache,
  seasonKeys: Map<string, { leagueName: string; season: string }>,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  log.section("Phase 5: Seasons")

  for (const [, sk] of seasonKeys) {
    const league = cache.resolveLeague(sk.leagueName)
    if (!league) {
      log.warn(`Cannot create season "${sk.season}" — league "${sk.leagueName}" not found`)
      continue
    }

    const seasonSlug = seasonUrlSlug(sk.season)
    const existing = cache.resolveSeason(league.id, seasonSlug)
    if (existing) {
      log.info(`Season exists: ${league.short_name} ${sk.season}`)
      continue
    }

    if (dryRun) {
      log.info(`[DRY] Would create season: ${league.short_name} ${sk.season}`)
      counters.seasonsUpserted++
      continue
    }

    const label = `${league.short_name} ${seasonSlug}`
    const { data, error } = await db
      .from("seasons")
      .upsert({
        league_id: league.id,
        slug: seasonSlug,
        label,
        status: "completed",
      }, { onConflict: "league_id,slug" })
      .select("id, slug, league_id")
      .single()

    if (error) {
      log.error(`Season upsert failed: ${error.message}`)
      continue
    }

    cache.registerSeason(data)
    counters.seasonsUpserted++
    log.ok(`Season created: ${label}`)

    // Auto-provision points config for the new season
    const { error: configErr } = await db.rpc("ensure_season_points_config", { p_season_id: data.id })
    if (configErr) log.warn(`Points config provision failed: ${configErr.message}`)
    else log.ok(`Points config provisioned for ${label}`)
  }
}

// ─── Phase 6: Season teams & squads ─────────────────────────────────────

async function upsertSeasonTeamsAndSquads(
  db: AnySupabase, cache: EntityCache,
  seasonKeys: Map<string, { leagueName: string; season: string }>,
  seasonTeams: Map<string, Set<string>>,
  seasonSquads: Map<string, Map<string, string[]>>,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  log.section("Phase 6: Season Teams & Squads")

  for (const [key, sk] of seasonKeys) {
    const league = cache.resolveLeague(sk.leagueName)
    if (!league) continue
    const season = cache.resolveSeason(league.id, seasonUrlSlug(sk.season))
    if (!season) continue

    // Season teams
    const teams = seasonTeams.get(key)
    if (teams) {
      const rows: Array<{ season_id: string; team_id: string }> = []
      for (const teamName of teams) {
        const team = cache.resolveTeam(teamName)
        if (!team) continue
        rows.push({ season_id: season.id, team_id: team.id })
      }
      if (rows.length > 0 && !dryRun) {
        const { error } = await db
          .from("season_teams")
          .upsert(rows, { onConflict: "season_id,team_id", ignoreDuplicates: true })
        if (error) log.error(`Season teams upsert: ${error.message}`)
        else counters.seasonTeamsUpserted += rows.length
      } else if (dryRun) {
        counters.seasonTeamsUpserted += rows.length
      }
    }

    // Season squads
    const squads = seasonSquads.get(key)
    if (squads) {
      const rows: Array<{
        season_id: string; team_id: string; player_id: string;
        is_captain: boolean; is_wicketkeeper: boolean
      }> = []
      for (const [teamName, playerNames] of squads) {
        const team = cache.resolveTeam(teamName)
        if (!team) continue
        for (const playerName of playerNames) {
          const player = cache.resolvePlayer(playerName)
          if (!player) continue
          rows.push({
            season_id: season.id, team_id: team.id, player_id: player.id,
            is_captain: false, is_wicketkeeper: false,
          })
        }
      }
      if (rows.length > 0 && !dryRun) {
        // Batch in chunks
        for (let i = 0; i < rows.length; i += 500) {
          const batch = rows.slice(i, i + 500)
          const { error } = await db
            .from("season_squads")
            .upsert(batch, { onConflict: "season_id,team_id,player_id", ignoreDuplicates: true })
          if (error) log.error(`Season squads batch: ${error.message}`)
          else counters.seasonSquadsUpserted += batch.length
        }
      } else if (dryRun) {
        counters.seasonSquadsUpserted += rows.length
      }
    }
  }

  log.ok(`Season teams: ${counters.seasonTeamsUpserted}, squads: ${counters.seasonSquadsUpserted}`)
}

// ─── Phase 7–10: Per-file match processing ──────────────────────────────

async function processFile(
  db: AnySupabase, cache: EntityCache,
  raw: CricsheetJSON, fileName: string,
  counters: PipelineCounters, dryRun: boolean,
): Promise<void> {
  const info = raw.info
  const teams = info.teams
  if (!teams || teams.length < 2) {
    log.warn(`${fileName}: Missing teams`)
    counters.filesSkipped++
    return
  }

  // Resolve entities
  const teamA = cache.resolveTeam(teams[0])
  const teamB = cache.resolveTeam(teams[1])
  if (!teamA) { counters.unmatchedTeams.push(teams[0]); counters.filesFailed++; return }
  if (!teamB) { counters.unmatchedTeams.push(teams[1]); counters.filesFailed++; return }

  const venue = info.venue ? cache.resolveVenue(info.venue) : null
  const eventName = info.event?.name
  const league = eventName ? cache.resolveLeague(eventName) : null
  const seasonStr = info.season ? String(info.season) : null
  const season = league && seasonStr
    ? cache.resolveSeason(league.id, seasonUrlSlug(seasonStr))
    : null

  if (!league || !season) {
    log.warn(`${fileName}: Cannot resolve league/season (event="${eventName}", season="${seasonStr}")`)
    counters.filesFailed++
    return
  }

  // Match number
  const matchNumber = info.event?.match_number ?? info.match_number ?? info.match_type_number ?? null
  const matchDate = info.dates?.[0]
  if (!matchDate) {
    log.warn(`${fileName}: No date`)
    counters.filesFailed++
    return
  }

  // Slug
  const slug = deriveMatchSlug(
    league.short_name, seasonStr!, matchNumber,
    teamA.short_name, teamB.short_name, matchDate,
  )

  // ── Phase 7: Match ──

  const toss = info.toss
  const outcome = info.outcome
  const officials = info.officials
  const format = mapFormat(info.match_type, (info as Record<string, unknown>).balls_per_over as number | undefined)

  let winnerId: string | null = null
  let winByRuns: number | null = null
  let winByWickets: number | null = null
  let resultType: string | null = null
  let method: string | null = null

  if (outcome) {
    if (outcome.winner) {
      const winnerTeam = cache.resolveTeam(outcome.winner)
      winnerId = winnerTeam?.id ?? null
      winByRuns = outcome.by?.runs ?? null
      winByWickets = outcome.by?.wickets ?? null
      resultType = "normal"
    }
    if (outcome.result === "no result") resultType = "no_result"
    if (outcome.result === "tie") resultType = "tie"
    if (outcome.method) method = outcome.method
  }

  let tossWinnerId: string | null = null
  let tossDecision: string | null = null
  if (toss) {
    const tossTeam = cache.resolveTeam(toss.winner)
    tossWinnerId = tossTeam?.id ?? null
    tossDecision = toss.decision === "bat" ? "bat" : toss.decision === "field" ? "field" : null
  }

  // Player of match
  let pomId: string | null = null
  if (info.player_of_match?.[0]) {
    const pom = cache.resolvePlayer(info.player_of_match[0])
    pomId = pom?.id ?? null
  }

  // Eliminator (super over winner in a tied match)
  let eliminatorTeamId: string | null = null
  if (outcome?.eliminator) {
    const elimTeam = cache.resolveTeam(outcome.eliminator)
    eliminatorTeamId = elimTeam?.id ?? null
    if (resultType === "tie" && eliminatorTeamId) {
      winnerId = eliminatorTeamId
    }
  }

  const matchRow: Record<string, unknown> = {
    slug,
    league_id: league.id,
    season_id: season.id,
    venue_id: venue?.id ?? null,
    team_a_id: teamA.id,
    team_b_id: teamB.id,
    match_number: matchNumber ? String(matchNumber) : null,
    stage: info.event?.stage ?? 'league',
    match_date: matchDate,
    format,
    toss_winner_id: tossWinnerId,
    toss_decision: tossDecision,
    winner_id: winnerId,
    win_by_runs: winByRuns,
    win_by_wickets: winByWickets,
    result_type: resultType,
    player_of_match_id: pomId,
    status: outcome ? "completed" : "upcoming",
    method: method,
    umpire_1: officials?.umpires?.[0] ?? null,
    umpire_2: officials?.umpires?.[1] ?? null,
    third_umpire: officials?.tv_umpires?.[0] ?? null,
    referee: officials?.match_referees?.[0] ?? null,
    reserve_umpire: officials?.reserve_umpires?.[0] ?? null,
    gender: info.gender ?? null,
    overs: info.overs ?? null,
    balls_per_over: (info as Record<string, unknown>).balls_per_over as number ?? 6,
    event_group: info.event?.group ?? null,
    eliminator_team_id: eliminatorTeamId,
    raw_cricsheet: raw,
    cricsheet_data_version: raw.meta?.data_version ?? null,
    source_revision: raw.meta?.revision ?? null,
    source_file: fileName,
    updated_at: new Date().toISOString(),
  }

  if (dryRun) {
    log.info(`[DRY] Match: ${slug}`)
    counters.matchesUpserted++
    counters.filesProcessed++
    return
  }

  const { data: matchData, error: matchErr } = await db
    .from("matches")
    .upsert(matchRow, { onConflict: "slug" })
    .select("id")
    .single()

  if (matchErr || !matchData) {
    log.error(`${fileName}: Match upsert failed: ${matchErr?.message}`)
    counters.filesFailed++
    return
  }

  const matchId: string = matchData.id
  counters.matchesUpserted++

  // ── Phase 8: Innings ──

  const allInnings = raw.innings ?? []
  if (allInnings.length === 0) {
    log.info(`${fileName}: No innings data (upcoming match?)`)
    counters.filesProcessed++
    return
  }

  const inningsMap = new Map<number, string>() // innings_number → innings_id

  for (let idx = 0; idx < allInnings.length; idx++) {
    const csInn = allInnings[idx]
    const isSuperOver = csInn.super_over === true
    const inningsNumber = isSuperOver ? idx + 1 : idx + 1
    const battingTeam = cache.resolveTeam(csInn.team)
    if (!battingTeam) {
      log.warn(`${fileName}: Cannot resolve batting team "${csInn.team}" for innings ${inningsNumber}`)
      continue
    }
    const bowlingTeamId = battingTeam.id === teamA.id ? teamB.id : teamA.id

    // Calculate innings totals from deliveries
    let totalRuns = 0, totalWickets = 0, totalBalls = 0
    let wides = 0, noBalls = 0, byes = 0, legByes = 0, penaltyRuns = 0

    for (const over of csInn.overs ?? []) {
      for (const del of over.deliveries) {
        totalRuns += del.runs.total
        const extras = del.extras ?? {}
        const isWide = (extras.wides ?? 0) > 0
        const isNoBall = (extras.noballs ?? 0) > 0

        if (!isWide && !isNoBall) totalBalls++
        else if (isNoBall) totalBalls++ // no-balls count as a ball in T20/ODI for over counting but... actually no-balls don't count as legal deliveries

        // Actually: legal deliveries = not wide, not no-ball
        // Let me recalculate
        // Wides and no-balls are NOT legal deliveries
        // But for total_balls in the schema, it represents legal deliveries faced

        wides += extras.wides ?? 0
        noBalls += extras.noballs ?? 0
        byes += extras.byes ?? 0
        legByes += extras.legbyes ?? 0
        penaltyRuns += extras.penalty ?? 0

        for (const w of del.wickets ?? []) {
          if (w.kind !== "retired hurt" && w.kind !== "retired not out") {
            totalWickets++
          }
        }
      }
    }

    // Recalculate total_balls as legal deliveries only
    totalBalls = 0
    for (const over of csInn.overs ?? []) {
      for (const del of over.deliveries) {
        const extras = del.extras ?? {}
        const isWide = (extras.wides ?? 0) > 0
        const isNoBall = (extras.noballs ?? 0) > 0
        if (!isWide && !isNoBall) totalBalls++
      }
    }

    const bpo = (info as Record<string, unknown>).balls_per_over as number ?? 6
    const inningsRow: Record<string, unknown> = {
      match_id: matchId,
      innings_number: inningsNumber,
      batting_team_id: battingTeam.id,
      bowling_team_id: bowlingTeamId,
      total_runs: totalRuns,
      total_wickets: totalWickets,
      total_balls: totalBalls,
      wides, no_balls: noBalls, byes, leg_byes: legByes,
      penalty_runs: penaltyRuns,
      is_super_over: isSuperOver,
      balls_per_over: bpo,
    }

    // DLS / revised target
    if (csInn.target) {
      if (csInn.target.runs != null) inningsRow.target_runs = csInn.target.runs
      if (csInn.target.overs != null) inningsRow.target_overs = csInn.target.overs
    }

    const { data: innData, error: innErr } = await db
      .from("innings")
      .upsert(inningsRow, { onConflict: "match_id,innings_number" })
      .select("id")
      .single()

    if (innErr || !innData) {
      log.error(`${fileName}: Innings ${inningsNumber} upsert failed: ${innErr?.message}`)
      continue
    }

    inningsMap.set(inningsNumber, innData.id)
    counters.inningsUpserted++
  }

  // ── Phase 9: Match Players (Playing XI from info.players) ──

  if (info.players) {
    const mpRows: Array<Record<string, unknown>> = []
    for (const [teamName, playerNames] of Object.entries(info.players)) {
      const team = cache.resolveTeam(teamName)
      if (!team) continue
      for (let i = 0; i < playerNames.length; i++) {
        const cricsheetId = info.registry?.people?.[playerNames[i]]?.unique_id
        const { player, conflict } = cache.resolvePlayerSafe(playerNames[i], cricsheetId)
        if (conflict) {
          counters.identityConflicts.push(conflict)
          log.warn(`${fileName}: Identity conflict in playing XI: "${playerNames[i]}" — ${conflict.type}`)
          continue
        }
        if (!player) {
          counters.unmatchedPlayers.push(`${playerNames[i]} (${teamName})`)
          continue
        }
        mpRows.push({
          match_id: matchId,
          team_id: team.id,
          player_id: player.id,
          playing_order: i + 1,
          is_captain: false,
          is_wicketkeeper: false,
        })
      }
    }

    if (mpRows.length > 0) {
      const { error } = await db
        .from("match_players")
        .upsert(mpRows, { onConflict: "match_id,player_id", ignoreDuplicates: false })
      if (error) log.error(`${fileName}: Match players: ${error.message}`)
      else counters.matchPlayersUpserted += mpRows.length
    }
  }

  // ── Phase 10: Deliveries ──

  const allDeliveryRows: Array<Record<string, unknown>> = []
  const dataVersion = raw.meta?.data_version ?? null
  const revision = raw.meta?.revision ?? null

  for (let idx = 0; idx < allInnings.length; idx++) {
    const csInn = allInnings[idx]
    const inningsNumber = idx + 1
    const inningsId = inningsMap.get(inningsNumber)
    if (!inningsId) continue

    for (const over of csInn.overs ?? []) {
      for (let di = 0; di < over.deliveries.length; di++) {
        const del = over.deliveries[di]

        const regPeople = raw.info.registry?.people

        const batterResult = cache.resolvePlayerSafe(del.batter, regPeople?.[del.batter]?.unique_id)
        const bowlerResult = cache.resolvePlayerSafe(del.bowler, regPeople?.[del.bowler]?.unique_id)
        const nonStrikerResult = cache.resolvePlayerSafe(del.non_striker, regPeople?.[del.non_striker]?.unique_id)

        for (const r of [batterResult, bowlerResult, nonStrikerResult]) {
          if (r.conflict) counters.identityConflicts.push(r.conflict)
        }

        const batter = batterResult.player
        const bowler = bowlerResult.player
        const nonStriker = nonStrikerResult.player

        if (!batter || !bowler || !nonStriker) {
          if (!batter) counters.unmatchedPlayers.push(del.batter)
          if (!bowler) counters.unmatchedPlayers.push(del.bowler)
          if (!nonStriker) counters.unmatchedPlayers.push(del.non_striker)
          continue
        }

        allDeliveryRows.push({
          match_id: matchId,
          innings_id: inningsId,
          innings_number: inningsNumber,
          over_number: over.over,
          delivery_number: di,
          actual_delivery: `${over.over}.${di + 1}`,
          batter_id: batter.id,
          non_striker_id: nonStriker.id,
          bowler_id: bowler.id,
          batter_runs: del.runs.batter,
          extras_runs: del.runs.extras,
          total_runs: del.runs.total,
          non_boundary: del.runs.non_boundary ?? null,
          runs: del.runs,
          extras: del.extras ?? null,
          wickets: del.wickets ?? null,
          replacements: del.replacements ?? null,
          review: del.review ?? null,
          raw_delivery: del,
          cricsheet_data_version: dataVersion,
          source_revision: revision,
          updated_at: new Date().toISOString(),
        })
      }
    }
  }

  if (allDeliveryRows.length > 0) {
    const BATCH = 500
    for (let i = 0; i < allDeliveryRows.length; i += BATCH) {
      const batch = allDeliveryRows.slice(i, i + BATCH)
      const { error } = await db
        .from("deliveries")
        .upsert(batch, { onConflict: "innings_id,over_number,delivery_number", ignoreDuplicates: false })
      if (error) {
        log.error(`${fileName}: Deliveries batch ${Math.floor(i / BATCH) + 1}: ${error.message}`)
        counters.errors.push(`${fileName}: delivery batch error`)
      } else {
        counters.deliveriesUpserted += batch.length
      }
    }
  }

  // ── Phase 9b: Substitutions ──

  const subRows: Array<Record<string, unknown>> = []
  for (let idx = 0; idx < allInnings.length; idx++) {
    const csInn = allInnings[idx]
    for (const over of csInn.overs ?? []) {
      for (const del of over.deliveries) {
        if (!del.replacements) continue
        const replacements = del.replacements as Record<string, Array<{ in: string; out: string; team: string; role?: string; reason?: string }>>
        for (const [, repList] of Object.entries(replacements)) {
          if (!Array.isArray(repList)) continue
          for (const rep of repList) {
            if (!rep.in) continue
            const teamName = rep.team ?? csInn.team
            const team = teamName ? cache.resolveTeam(teamName) : null
            const playerIn = cache.resolvePlayer(rep.in)
            const playerOut = rep.out ? cache.resolvePlayer(rep.out) : null
            if (!playerIn || !team) continue
            subRows.push({
              match_id: matchId,
              team_id: team.id,
              player_in_id: playerIn.id,
              player_out_id: playerOut?.id ?? null,
              over_number: over.over,
              innings_number: idx + 1,
              role: rep.role ?? null,
              reason: rep.reason ?? null,
              raw_data: rep,
            })
          }
        }
      }
    }
  }
  if (subRows.length > 0) {
    // Delete existing substitutions for this match before re-inserting (idempotent)
    await db.from("match_substitutions").delete().eq("match_id", matchId)
    const { error: subErr } = await db.from("match_substitutions").insert(subRows)
    if (subErr) log.warn(`${fileName}: Substitutions: ${subErr.message}`)
  }

  // ── Ingestion Log ──

  await db.from("ingestion_log").delete().eq("source_file", fileName)
  await db.from("ingestion_log").insert({
    match_id: matchId,
    source_file: fileName,
    data_version: raw.meta?.data_version ?? null,
    revision: raw.meta?.revision ?? null,
    status: "completed",
    completed_at: new Date().toISOString(),
    ingestion_version: "1.0.0",
  })

  counters.filesProcessed++
}

// ─── Main ────────────────────────────────────────────────────────────────

async function main() {
  loadEnv()

  const args = process.argv.slice(2)
  const dryRun = args.includes("--dry-run")

  // Parse --country (required)
  const countryIdx = args.indexOf("--country")
  const country = countryIdx >= 0 ? args[countryIdx + 1] : null
  if (!country) {
    console.error("Error: --country is required.\n")
    console.error("Usage: npx tsx lib/ingestion/ingest-cricsheet.ts --country <country> <file.json ...> [--dry-run]")
    console.error("\nExamples:")
    console.error('  npx tsx lib/ingestion/ingest-cricsheet.ts --country "South Africa" ./data/sa20/*.json')
    console.error('  npx tsx lib/ingestion/ingest-cricsheet.ts --country "India" ./data/ipl/*.json')
    process.exit(1)
  }

  const filePaths = resolveFiles(args.filter((_, i) => i !== countryIdx && i !== countryIdx + 1))

  if (filePaths.length === 0) {
    console.error("Usage: npx tsx lib/ingestion/ingest-cricsheet.ts --country <country> <file.json ...> [--dry-run]")
    process.exit(1)
  }

  console.log(`\nCricCity Ingestion Pipeline${dryRun ? " [DRY RUN]" : ""}`)
  console.log(`Country: ${country}`)
  console.log(`Files:   ${filePaths.length}`)

  // Parse all files
  const parsed: Array<{ raw: CricsheetJSON; fileName: string }> = []
  for (const fp of filePaths) {
    const raw = readCricsheetFile(fp)
    if (!raw) {
      log.error(`Invalid JSON: ${path.basename(fp)}`)
      continue
    }
    parsed.push({ raw, fileName: path.basename(fp) })
  }

  if (parsed.length === 0) {
    log.error("No valid Cricsheet JSON files found")
    process.exit(1)
  }

  const db = getSupabase()
  const cache = new EntityCache()
  const counters = newCounters()

  // Load existing entities
  log.section("Loading existing entities from database")
  await cache.loadAll(db)
  log.ok(`Loaded: ${cache.teams.size} teams, ${cache.players.size} players, ${cache.venues.size} venues, ${cache.leagues.size} leagues, ${cache.seasons.size} seasons`)

  // Pass 1: Collect all reference data
  log.section("Pass 1: Collecting reference data from all files")
  const refData = collectReferenceData(parsed.map((p) => p.raw))
  log.ok(`Found: ${refData.venues.size} venues, ${refData.teams.size} teams, ${refData.players.size} players, ${refData.leagues.size} leagues, ${refData.seasonKeys.size} seasons`)

  // Upsert reference data in dependency order
  await upsertVenues(db, cache, refData.venues, country, counters, dryRun)
  await upsertTeams(db, cache, refData.teams, counters, dryRun)
  await upsertPlayers(db, cache, refData.players, refData.registry, counters, dryRun)
  await upsertLeagues(db, cache, refData.leagues, counters, dryRun)
  await upsertSeasons(db, cache, refData.seasonKeys, counters, dryRun)
  await upsertSeasonTeamsAndSquads(db, cache, refData.seasonKeys, refData.seasonTeams, refData.seasonSquads, counters, dryRun)

  // Pass 2: Process each file for match data
  log.section("Pass 2: Processing matches")
  for (const { raw, fileName } of parsed) {
    log.info(`Processing: ${fileName}`)
    try {
      await processFile(db, cache, raw, fileName, counters, dryRun)
    } catch (err) {
      log.error(`${fileName}: ${err instanceof Error ? err.message : String(err)}`)
      counters.filesFailed++
      counters.errors.push(`${fileName}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  // Summary
  log.section("INGESTION SUMMARY")
  console.log(`  Files processed:     ${counters.filesProcessed}`)
  console.log(`  Files skipped:       ${counters.filesSkipped}`)
  console.log(`  Files failed:        ${counters.filesFailed}`)
  console.log(`  Venues upserted:     ${counters.venuesUpserted}`)
  console.log(`  Teams upserted:      ${counters.teamsUpserted}`)
  console.log(`  Players upserted:    ${counters.playersUpserted}`)
  console.log(`  Leagues upserted:    ${counters.leaguesUpserted}`)
  console.log(`  Seasons upserted:    ${counters.seasonsUpserted}`)
  console.log(`  Season teams:        ${counters.seasonTeamsUpserted}`)
  console.log(`  Season squads:       ${counters.seasonSquadsUpserted}`)
  console.log(`  Matches upserted:    ${counters.matchesUpserted}`)
  console.log(`  Innings upserted:    ${counters.inningsUpserted}`)
  console.log(`  Match players:       ${counters.matchPlayersUpserted}`)
  console.log(`  Deliveries upserted: ${counters.deliveriesUpserted}`)

  if (counters.identityConflicts.length > 0) {
    const unique = new Map<string, PlayerIdentityConflict>()
    for (const c of counters.identityConflicts) {
      unique.set(`${c.incomingName}:${c.incomingCricsheetId}`, c)
    }
    console.log(`\n  Identity conflicts (${unique.size}):`)
    for (const [, c] of unique) {
      console.log(`    - [${c.type}] "${c.incomingName}" (cricsheet_id=${c.incomingCricsheetId}) vs "${c.existingPlayerName}" (db_cricsheet_id=${c.existingCricsheetId ?? "none"})`)
    }
  }

  if (counters.unmatchedTeams.length > 0) {
    const unique = [...new Set(counters.unmatchedTeams)]
    console.log(`\n  Unmatched teams (${unique.length}):`)
    for (const t of unique) console.log(`    - ${t}`)
  }
  if (counters.unmatchedPlayers.length > 0) {
    const unique = [...new Set(counters.unmatchedPlayers)]
    console.log(`\n  Unmatched players (${unique.length}):`)
    for (const p of unique.slice(0, 20)) console.log(`    - ${p}`)
    if (unique.length > 20) console.log(`    ... and ${unique.length - 20} more`)
  }
  if (counters.errors.length > 0) {
    console.log(`\n  Errors (${counters.errors.length}):`)
    for (const e of counters.errors) console.log(`    - ${e}`)
  }

  if (counters.filesFailed > 0) process.exit(1)
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
