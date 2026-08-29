/* eslint-disable @typescript-eslint/no-require-imports -- next-sitemap loads
   this file via CommonJS `require`, so it must stay CommonJS itself. */

// Load .env.local the same way `next build` does, since next-sitemap runs
// as a separate postbuild process and doesn't inherit Next's env loading.
require('@next/env').loadEnvConfig(process.cwd())

const { createClient } = require('@supabase/supabase-js')

/** Leagues/teams/venues are server-rendered (`ƒ`) routes, so next-sitemap's
 * default static-file crawler never discovers them — they have to be
 * queried and injected explicitly here. */
async function getDynamicPaths() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    console.warn(
      '[next-sitemap] Missing NEXT_PUBLIC_SUPABASE_URL/NEXT_PUBLIC_SUPABASE_ANON_KEY — ' +
      'skipping league/team/venue URLs. Sitemap will only contain static routes.'
    )
    return []
  }

  const supabase = createClient(url, anonKey, { auth: { persistSession: false } })
  const now = new Date().toISOString()
  const paths = []

  const [{ data: leagues, error: leaguesError }, { data: teams, error: teamsError }, { data: venues, error: venuesError }] =
    await Promise.all([
      // Only actively-listed leagues — mirrors the filter the /leagues
      // page itself uses (lib/supabase/league-queries.ts getAllLeagues).
      supabase.from('leagues').select('slug').eq('status', 'active'),
      supabase.from('teams').select('slug'),
      supabase.from('venues').select('slug'),
    ])

  if (leaguesError) console.warn('[next-sitemap] Failed to fetch leagues:', leaguesError.message)
  if (teamsError) console.warn('[next-sitemap] Failed to fetch teams:', teamsError.message)
  if (venuesError) console.warn('[next-sitemap] Failed to fetch venues:', venuesError.message)

  for (const row of leagues ?? []) {
    paths.push({ loc: `/leagues/${row.slug}`, changefreq: 'daily', priority: 0.8, lastmod: now })
  }
  for (const row of teams ?? []) {
    paths.push({ loc: `/teams/${row.slug}`, changefreq: 'weekly', priority: 0.7, lastmod: now })
  }
  for (const row of venues ?? []) {
    paths.push({ loc: `/venues/${row.slug}`, changefreq: 'weekly', priority: 0.6, lastmod: now })
  }

  return paths
}

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.criccity.in',
  generateRobotsTxt: true,
  changefreq: 'weekly',
  priority: 0.7,
  sitemapSize: 7000,
  // App-Router icon/manifest file conventions produce servable routes that
  // next-sitemap's static-file crawler picks up as if they were pages —
  // they aren't, and shouldn't be indexed.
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
      // Read the post's frontmatter date so lastmod reflects the actual
      // content date rather than the build timestamp.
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
