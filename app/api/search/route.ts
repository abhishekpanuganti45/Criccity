import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

interface SearchResult {
  type: "league" | "team" | "venue" | "player" | "match"
  id: string
  title: string
  subtitle: string | null
  href: string
  imageUrl: string | null
}

function escapeIlike(s: string): string {
  return s.replace(/[%_\\]/g, (ch) => `\\${ch}`)
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 30
const RATE_LIMIT_MAP_CAP = 10_000
let lastCleanup = Date.now()

function isRateLimited(ip: string): boolean {
  const now = Date.now()

  if (now - lastCleanup > RATE_LIMIT_WINDOW_MS || rateLimitMap.size > RATE_LIMIT_MAP_CAP) {
    for (const [key, entry] of rateLimitMap) {
      if (now >= entry.resetAt) rateLimitMap.delete(key)
    }
    lastCleanup = now
  }

  const entry = rateLimitMap.get(ip)
  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }
  entry.count++
  return entry.count > RATE_LIMIT_MAX
}

const QUERY_MAX_LENGTH = 60

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    )
  }

  const q = request.nextUrl.searchParams.get("q")?.trim()
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] })
  }
  if (q.length > QUERY_MAX_LENGTH) {
    return NextResponse.json({ results: [] })
  }

  const supabase = createServerClient()
  const pattern = `%${escapeIlike(q)}%`

  const [leagues, teams, venues, players] = await Promise.all([
    supabase
      .from("leagues")
      .select("id, slug, name, short_name, logo_url, country")
      .or(`name.ilike.${pattern},short_name.ilike.${pattern}`)
      .limit(5),

    supabase
      .from("teams")
      .select("id, slug, name, short_name, logo_url")
      .or(`name.ilike.${pattern},short_name.ilike.${pattern}`)
      .limit(5),

    supabase
      .from("venues")
      .select("id, slug, name, city, country")
      .or(`name.ilike.${pattern},city.ilike.${pattern}`)
      .limit(5),

    supabase
      .from("players")
      .select("id, slug, full_name, role, image_url")
      .ilike("full_name", pattern)
      .limit(5),
  ])

  const results: SearchResult[] = []

  for (const row of leagues.data ?? []) {
    if (!row.slug) continue
    results.push({
      type: "league",
      id: row.id,
      title: row.name,
      subtitle: [row.short_name, row.country].filter(Boolean).join(" · "),
      href: `/leagues/${encodeURIComponent(row.slug)}`,
      imageUrl: row.logo_url,
    })
  }

  for (const row of teams.data ?? []) {
    if (!row.slug) continue
    results.push({
      type: "team",
      id: row.id,
      title: row.name,
      subtitle: row.short_name,
      href: `/teams/${encodeURIComponent(row.slug)}`,
      imageUrl: row.logo_url,
    })
  }

  for (const row of venues.data ?? []) {
    if (!row.slug) continue
    results.push({
      type: "venue",
      id: row.id,
      title: row.name,
      subtitle: [row.city, row.country].filter(Boolean).join(", "),
      href: `/venues/${encodeURIComponent(row.slug)}`,
      imageUrl: null,
    })
  }

  // No dedicated player page exists yet — send player results to the team
  // directory rather than a slug-based route that would 404.
  for (const row of players.data ?? []) {
    results.push({
      type: "player",
      id: row.id,
      title: row.full_name,
      subtitle: row.role,
      href: `/teams`,
      imageUrl: row.image_url,
    })
  }

  // Match search: find teams matching query, then fetch their matches
  const matchTeamIds = (teams.data ?? []).map((t) => t.id)
  if (matchTeamIds.length > 0) {
    const { data: matchRows } = await supabase
      .from("matches")
      .select(`
        id,
        slug,
        match_number,
        match_date,
        status,
        team_a:teams!team_a_id(name, short_name),
        team_b:teams!team_b_id(name, short_name),
        league:leagues!league_id(slug, name),
        season:seasons!season_id(label)
      `)
      .or(`team_a_id.in.(${matchTeamIds.join(",")}),team_b_id.in.(${matchTeamIds.join(",")})`)
      .order("match_date", { ascending: false })
      .limit(5)

    for (const row of matchRows ?? []) {
      const teamA = row.team_a as unknown as { name: string; short_name: string } | null
      const teamB = row.team_b as unknown as { name: string; short_name: string } | null
      const league = row.league as unknown as { slug: string; name: string } | null
      const season = row.season as unknown as { label: string } | null
      const matchSlug = (row as unknown as { slug: string | null }).slug

      if (!teamA || !teamB || !league?.slug || !season?.label) continue

      const matchTitle = `${teamA.short_name} vs ${teamB.short_name}`
      const datePart = row.match_date
        ? new Date(row.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        : null
      const subtitle = [row.match_number ? `Match ${row.match_number}` : null, datePart, row.status].filter(Boolean).join(" · ")

      const seasonPath = `/leagues/${encodeURIComponent(league.slug)}/matches/${encodeURIComponent(season.label)}`
      const href = matchSlug ? `${seasonPath}/${matchSlug}` : seasonPath

      results.push({
        type: "match",
        id: row.id,
        title: matchTitle,
        subtitle,
        href,
        imageUrl: null,
      })
    }
  }

  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  )
}
