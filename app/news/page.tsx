import type { Metadata } from "next"
import { Newspaper } from "lucide-react"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { EmptyState } from "@/components/ui/empty-state"
import { LeagueNewsCard } from "@/components/cricket/league-news-card"
import { getPublishedArticles } from "@/lib/supabase/news-queries"
import { breadcrumbJsonLd } from "@/lib/seo"

export const revalidate = 1728000

export const metadata: Metadata = {
  title: "Cricket News & Updates | CricCity",
  description: "Latest cricket news, match reports, team valuations, transfer updates, and editorial analysis covering franchise leagues worldwide on CricCity.",
  alternates: { canonical: `${SITE_URL}/news` },
  openGraph: {
    title: "Cricket News & Updates — CricCity",
    description: "Latest cricket news, match reports, and updates.",
    url: `${SITE_URL}/news`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cricket News & Updates — CricCity",
    description: "Latest cricket news, match reports, and updates on CricCity.",
    site: TWITTER_HANDLE,
  },
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export default async function NewsPage() {
  const articles = await getPublishedArticles(30)

  return (
    <PageWrapper>
      <Navbar />
      <Section className="!pt-2 md:!pt-12">
        <Container>
          <h1 className="text-h1 font-bold text-text-primary">News</h1>
          <p className="mt-2 text-body text-text-secondary">
            Latest cricket news, match reports, and updates.
          </p>

          {articles.length === 0 ? (
            <EmptyState
              className="mt-6"
              icon={<Newspaper />}
              title="No news available"
              description="Cricket news and updates will appear here once published."
            />
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <LeagueNewsCard
                  key={article.id}
                  headline={article.title}
                  summary={article.summary ?? undefined}
                  imageUrl={article.cover_image_url ?? undefined}
                  imageAlt={article.title}
                  category={article.category ?? undefined}
                  date={article.published_at ? formatDate(article.published_at) : undefined}
                  author={article.author ?? undefined}
                  href={`/news/${article.slug}`}
                />
              ))}
            </div>
          )}
        </Container>
      </Section>
      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "News" },
          ])),
        }}
      />
    </PageWrapper>
  )
}
