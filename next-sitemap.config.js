/* eslint-disable @typescript-eslint/no-require-imports -- next-sitemap loads
   this file via CommonJS `require`, so it must stay CommonJS itself. */

// Load .env.local the same way `next build` does, since next-sitemap runs
// as a separate postbuild process and doesn't inherit Next's env loading.
require('@next/env').loadEnvConfig(process.cwd())

const { createClient } = require('@supabase/supabase-js')

const LEAGUE_SEASON_SECTIONS = [
  'fixtures',
  'matches',
  'points-table',
  'most-runs',
  'most-wickets',
  'teams',
  'venues',
  'records',
  'stats',
  'news',
]

const TEAM_SUB_PAGES = ['squad', 'fixtures', 'matches', 'records', 'stats']
const VENUE_SUB_PAGES = ['matches', 'stats', 'records']

async function getDynamicPaths() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    console.warn(
      '[next-sitemap] Missing NEXT_PUBLIC_SUPABASE_URL/NEXT_PUBLIC_SUPABASE_ANON_KEY — ' +
      'skipping dynamic URLs. Sitemap will only contain static routes.'
    )
    return []
  }

  const supabase = createClient(url, anonKey, { auth: { persistSession: false } })
  const now = new Date().toISOString()
  const paths = []

  // ── Fetch all data in parallel ──────────────────────────────────────

  const [
    { data: leagues, error: leaguesErr },
    { data: teams, error: teamsErr },
    { data: venues, error: venuesErr },
    { data: seasons, error: seasonsErr },
    { data: matches, error: matchesErr },
  ] = await Promise.all([
    supabase.from('leagues').select('id, slug').eq('status', 'active'),
    supabase.from('teams').select('id, slug, short_name'),
    supabase.from('venues').select('id, slug'),
    supabase.from('seasons').select('id, slug, league_id'),
    supabase.from('matches').select('slug, season_id, venue_id, team_a_id, team_b_id, match_date'),
  ])

  if (leaguesErr) console.warn('[next-sitemap] leagues:', leaguesErr.message)
  if (teamsErr) console.warn('[next-sitemap] teams:', teamsErr.message)
  if (venuesErr) console.warn('[next-sitemap] venues:', venuesErr.message)
  if (seasonsErr) console.warn('[next-sitemap] seasons:', seasonsErr.message)
  if (matchesErr) console.warn('[next-sitemap] matches:', matchesErr.message)

  const leagueList = leagues ?? []
  const teamList = teams ?? []
  const venueList = venues ?? []
  const seasonList = seasons ?? []
  const matchList = matches ?? []

  // ── Build lookup maps ───────────────────────────────────────────────

  const leagueById = new Map()
  for (const l of leagueList) leagueById.set(l.id, l)

  const teamById = new Map()
  for (const t of teamList) teamById.set(t.id, t)

  const venueById = new Map()
  for (const v of venueList) venueById.set(v.id, v)

  const seasonById = new Map()
  for (const s of seasonList) seasonById.set(s.id, s)

  // League slug → season slugs
  const leagueSeasons = new Map()
  for (const s of seasonList) {
    const league = leagueById.get(s.league_id)
    if (!league) continue
    if (!leagueSeasons.has(league.slug)) leagueSeasons.set(league.slug, [])
    leagueSeasons.get(league.slug).push(s.slug)
  }

  // ── 1. League overview pages ────────────────────────────────────────

  for (const l of leagueList) {
    paths.push({ loc: `/leagues/${l.slug}`, changefreq: 'daily', priority: 0.8, lastmod: now })
  }

  // ── 2. League season section pages ──────────────────────────────────

  for (const l of leagueList) {
    const seasonSlugs = leagueSeasons.get(l.slug) ?? []
    for (const ss of seasonSlugs) {
      for (const section of LEAGUE_SEASON_SECTIONS) {
        paths.push({
          loc: `/leagues/${l.slug}/${section}/${ss}`,
          changefreq: 'weekly',
          priority: 0.6,
          lastmod: now,
        })
      }
    }
  }

  // ── 3. League H2H landing + history pages ───────────────────────────

  for (const l of leagueList) {
    paths.push({ loc: `/leagues/${l.slug}/head-to-head`, changefreq: 'weekly', priority: 0.6, lastmod: now })
    paths.push({ loc: `/leagues/${l.slug}/history`, changefreq: 'monthly', priority: 0.5, lastmod: now })
  }

  // ── 4. League H2H matchup pages (short_name-vs-short_name) ──────────

  // Build set of teams per league from matches
  const leagueTeamIds = new Map()
  for (const m of matchList) {
    const season = seasonById.get(m.season_id)
    if (!season) continue
    const league = leagueById.get(season.league_id)
    if (!league) continue
    if (!leagueTeamIds.has(league.slug)) leagueTeamIds.set(league.slug, new Set())
    const s = leagueTeamIds.get(league.slug)
    s.add(m.team_a_id)
    s.add(m.team_b_id)
  }

  // Build unique matchup pairs per league
  const leagueMatchupSlugs = new Map()
  for (const m of matchList) {
    const season = seasonById.get(m.season_id)
    if (!season) continue
    const league = leagueById.get(season.league_id)
    if (!league) continue
    const tA = teamById.get(m.team_a_id)
    const tB = teamById.get(m.team_b_id)
    if (!tA || !tB) continue
    const snA = tA.short_name.toLowerCase()
    const snB = tB.short_name.toLowerCase()
    const matchupSlug = snA < snB ? `${snA}-vs-${snB}` : `${snB}-vs-${snA}`
    if (!leagueMatchupSlugs.has(league.slug)) leagueMatchupSlugs.set(league.slug, new Set())
    leagueMatchupSlugs.get(league.slug).add(matchupSlug)
  }

  for (const [leagueSlug, matchups] of leagueMatchupSlugs) {
    for (const matchup of matchups) {
      paths.push({
        loc: `/leagues/${leagueSlug}/head-to-head/${matchup}`,
        changefreq: 'weekly',
        priority: 0.5,
        lastmod: now,
      })
    }
  }

  // ── 5. Individual match pages + scorecard pages ─────────────────────

  for (const m of matchList) {
    if (!m.slug) continue
    const season = seasonById.get(m.season_id)
    if (!season) continue
    const league = leagueById.get(season.league_id)
    if (!league) continue

    const lastmod = m.match_date ? new Date(m.match_date).toISOString() : now

    paths.push({
      loc: `/leagues/${league.slug}/matches/${season.slug}/${m.slug}`,
      changefreq: 'monthly',
      priority: 0.5,
      lastmod,
    })
    paths.push({
      loc: `/leagues/${league.slug}/matches/${season.slug}/${m.slug}/scorecard`,
      changefreq: 'monthly',
      priority: 0.4,
      lastmod,
    })
  }

  // ── 6. League season team pages ─────────────────────────────────────

  // Track which teams played in which league/season
  const leagueSeasonTeams = new Map()
  for (const m of matchList) {
    const season = seasonById.get(m.season_id)
    if (!season) continue
    const league = leagueById.get(season.league_id)
    if (!league) continue
    const key = `${league.slug}/${season.slug}`
    if (!leagueSeasonTeams.has(key)) leagueSeasonTeams.set(key, new Set())
    const s = leagueSeasonTeams.get(key)
    s.add(m.team_a_id)
    s.add(m.team_b_id)
  }

  for (const [key, teamIds] of leagueSeasonTeams) {
    for (const tid of teamIds) {
      const team = teamById.get(tid)
      if (!team) continue
      paths.push({
        loc: `/leagues/${key.split('/')[0]}/teams/${key.split('/')[1]}/${team.slug}`,
        changefreq: 'weekly',
        priority: 0.5,
        lastmod: now,
      })
    }
  }

  // ── 7. League season venue pages ────────────────────────────────────

  const leagueSeasonVenues = new Map()
  for (const m of matchList) {
    if (!m.venue_id) continue
    const season = seasonById.get(m.season_id)
    if (!season) continue
    const league = leagueById.get(season.league_id)
    if (!league) continue
    const key = `${league.slug}/${season.slug}`
    if (!leagueSeasonVenues.has(key)) leagueSeasonVenues.set(key, new Set())
    leagueSeasonVenues.get(key).add(m.venue_id)
  }

  for (const [key, venueIds] of leagueSeasonVenues) {
    for (const vid of venueIds) {
      const venue = venueById.get(vid)
      if (!venue) continue
      paths.push({
        loc: `/leagues/${key.split('/')[0]}/venues/${key.split('/')[1]}/${venue.slug}`,
        changefreq: 'weekly',
        priority: 0.4,
        lastmod: now,
      })
    }
  }

  // ── 8. Team overview + sub-pages ────────────────────────────────────

  for (const t of teamList) {
    paths.push({ loc: `/teams/${t.slug}`, changefreq: 'weekly', priority: 0.7, lastmod: now })
    for (const sub of TEAM_SUB_PAGES) {
      paths.push({ loc: `/teams/${t.slug}/${sub}`, changefreq: 'weekly', priority: 0.5, lastmod: now })
    }
  }

  // ── 9. Team H2H pages ───────────────────────────────────────────────
  // Only include pairs that have actually played each other.
  // Include both directions since each has its own canonical URL.

  const playedPairs = new Set()
  for (const m of matchList) {
    const tA = teamById.get(m.team_a_id)
    const tB = teamById.get(m.team_b_id)
    if (!tA || !tB) continue
    const pair = tA.slug < tB.slug ? `${tA.slug}|${tB.slug}` : `${tB.slug}|${tA.slug}`
    playedPairs.add(pair)
  }

  for (const pair of playedPairs) {
    const [slugA, slugB] = pair.split('|')
    paths.push({ loc: `/teams/${slugA}/head-to-head/${slugB}`, changefreq: 'weekly', priority: 0.4, lastmod: now })
    paths.push({ loc: `/teams/${slugB}/head-to-head/${slugA}`, changefreq: 'weekly', priority: 0.4, lastmod: now })
  }

  // ── 10. Venue overview + sub-pages ──────────────────────────────────

  for (const v of venueList) {
    paths.push({ loc: `/venues/${v.slug}`, changefreq: 'weekly', priority: 0.6, lastmod: now })
    for (const sub of VENUE_SUB_PAGES) {
      paths.push({ loc: `/venues/${v.slug}/${sub}`, changefreq: 'weekly', priority: 0.4, lastmod: now })
    }
  }

  console.log(`[next-sitemap] Generated ${paths.length} dynamic URLs`)
  return paths
}

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.criccity.in',
  generateRobotsTxt: true,
  changefreq: 'weekly',
  priority: 0.7,
  sitemapSize: 7000,
  exclude: ['/apple-icon.png', '/icon0.svg', '/icon1.png', '/manifest.json', '/api/*', '/rankings', '/rankings/*'],
  robotsTxtOptions: {
    policies: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
  },
  additionalPaths: async () => getDynamicPaths(),
  transform: async (config, path) => {
    const defaults = {
      loc: path,
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod: config.autoLastmod ? new Date().toISOString() : undefined,
    }

    if (path.startsWith('/blog/')) {
      try {
        const fs = require('fs')
        const matter = require('gray-matter')
        const slug = path.replace('/blog/', '')
        const filePath = require('path').join(process.cwd(), 'content', 'posts', `${slug}.mdx`)
        if (fs.existsSync(filePath)) {
          const { data } = matter(fs.readFileSync(filePath, 'utf8'))
          const postDate = data.updatedDate || data.date
          if (postDate) defaults.lastmod = new Date(postDate).toISOString()
        }
      } catch { /* fall through to build timestamp */ }
      defaults.changefreq = 'monthly'
      defaults.priority = 0.6
    }

    return defaults
  },
}
