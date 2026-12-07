import { unstable_cache } from "next/cache"
import { createServerClient } from "./server"

export interface NewsArticleListItem {
  id: string
  slug: string
  title: string
  summary: string | null
  cover_image_url: string | null
  category: string | null
  author: string | null
  published_at: string | null
  league: { name: string; slug: string } | null
}

export interface NewsArticle {
  id: string
  slug: string
  title: string
  summary: string | null
  cover_image_url: string | null
  category: string | null
  author: string | null
  body: string | null
  published_at: string | null
  updated_at: string | null
  league_id: string | null
  season_id: string | null
  league: { name: string; slug: string } | null
}

export const getPublishedArticles = unstable_cache(
  async (limit = 30) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("news_articles")
      .select("id, slug, title, summary, cover_image_url, category, author, published_at, league:leagues!league_id(name, slug)")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit)

    if (!data) return []
    return data.map((row) => ({
      ...row,
      league: Array.isArray(row.league) ? row.league[0] ?? null : row.league ?? null,
    })) as NewsArticleListItem[]
  },
  ["published-articles"],
  { revalidate: 3600 }
)

export const getArticleBySlug = unstable_cache(
  async (slug: string) => {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("news_articles")
      .select("id, slug, title, summary, cover_image_url, category, author, body, published_at, updated_at, league_id, season_id, league:leagues!league_id(name, slug)")
      .eq("slug", slug)
      .eq("status", "published")
      .single()

    if (!data) return null
    return {
      ...data,
      league: Array.isArray(data.league) ? data.league[0] ?? null : data.league ?? null,
    } as NewsArticle
  },
  ["article-by-slug"],
  { revalidate: 21600 }
)

export const getRelatedArticles = unstable_cache(
  async (articleId: string, leagueId: string | null, category: string | null, limit = 4) => {
    const supabase = createServerClient()
    let query = supabase
      .from("news_articles")
      .select("id, slug, title, summary, cover_image_url, category, author, published_at")
      .eq("status", "published")
      .neq("id", articleId)
      .order("published_at", { ascending: false })
      .limit(limit)

    if (leagueId) {
      query = query.eq("league_id", leagueId)
    }

    const { data } = await query
    return (data ?? []) as unknown as NewsArticleListItem[]
  },
  ["related-articles"],
  { revalidate: 21600 }
)
