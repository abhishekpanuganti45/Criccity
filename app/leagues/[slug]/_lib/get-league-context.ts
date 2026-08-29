import { cache } from "react"
import { getLeagueBySlug, getLeagueSeasons } from "@/lib/supabase/league-queries"

export interface LeagueContext {
  league: NonNullable<Awaited<ReturnType<typeof getLeagueBySlug>>>
  seasons: Awaited<ReturnType<typeof getLeagueSeasons>>
  currentSeason: Awaited<ReturnType<typeof getLeagueSeasons>>[number] | null
  seasonId: string | null
  basePath: string
}

export const getLeagueContext = cache(async (slug: string, seasonParam?: string): Promise<LeagueContext | null> => {
  let league: Awaited<ReturnType<typeof getLeagueBySlug>> = null
  try {
    league = await getLeagueBySlug(slug)
  } catch {
    return null
  }
  if (!league) return null

  const seasons = await getLeagueSeasons(league.id)

  const currentSeason = seasonParam
    ? seasons.find((s) => s.slug === seasonParam || s.label === seasonParam || s.id === seasonParam) ?? seasons.find((s) => s.is_current) ?? seasons[0] ?? null
    : seasons.find((s) => s.is_current) ?? seasons[0] ?? null

  return {
    league,
    seasons,
    currentSeason,
    seasonId: currentSeason?.id ?? null,
    basePath: `/leagues/${slug}`,
  }
})
