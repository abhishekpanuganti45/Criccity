import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { Newspaper } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { LeagueNewsCard } from "@/components/cricket/league-news-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getLeagueNews } from "@/lib/supabase/league-queries"
import { getLeagueContext } from "../../../_lib/get-league-context"
import { breadcrumbJsonLd } from "@/lib/seo"
import { formatDate } from "../../../_lib/helpers"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) return { title: "League not found | CricCity" }
  const title = `${ctx.league.name} News & Updates ${ctx.currentSeason?.label ?? ""} | CricCity`
  const description = `Latest news, match reports, and updates for ${ctx.league.name} ${ctx.currentSeason?.label ?? ""} on CricCity.`
  const url = `${SITE_URL}${ctx.basePath}/news/${ctx.currentSeason?.slug ?? ""}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website" , images: [DEFAULT_OG_IMAGE], locale: "en_IN"},
    twitter: { card: "summary_large_image", title, description, site: TWITTER_HANDLE },
  }
}

export default async function NewsPage({ params }: { params: Promise<{ slug: string; season: string }> }) {
  const { slug, season } = await params
  const ctx = await getLeagueContext(slug, season)
  if (!ctx) notFound()

  const news = await getLeagueNews(ctx.league.id, ctx.seasonId, 30)

  return (
    <>
    <h1 className="text-h2 font-bold tracking-tight text-text-primary sm:text-h1">{ctx.league.name} News & Updates {ctx.currentSeason?.label ?? ""}</h1>
    <Section>
      <Container>
        <p className="sr-only">
          Latest news and updates from {ctx.league.name} {ctx.currentSeason?.label ?? ""} — transfers, injuries, match previews, and post-match analysis.
        </p>
      </Container>
      <Container>
        {news.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={<Newspaper />}
            title="No news available"
            description="News and updates for this league will show up here."
          />
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <LeagueNewsCard
                key={item.id}
                headline={item.title}
                summary={item.summary ?? undefined}
                imageUrl={item.cover_image_url ?? undefined}
                category={item.category ?? undefined}
                date={item.published_at ? formatDate(item.published_at) : undefined}
                author={item.author ?? undefined}
                href={`/news/${item.slug}`}
              />
            ))}
          </div>
        )}
      </Container>
    </Section>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Leagues", href: "/leagues" },
          { name: ctx.league.name, href: ctx.basePath },
          { name: season },
          { name: "News" },
        ])),
      }}
    />
    </>
  )
}
