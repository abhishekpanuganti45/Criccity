import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { BackButton } from "@/components/ui/back-button"
import { ArticleLayout } from "@/components/article"
import { ArticleBlocks } from "@/components/article"
import { getArticleBySlug, getPublishedArticles, getRelatedArticles } from "@/lib/supabase/news-queries"
import { parseArticleBody } from "@/lib/news-content"
import { formatArticleDate } from "@/lib/article-date"
import { breadcrumbJsonLd } from "@/lib/seo"

export const revalidate = 2592000

export async function generateStaticParams() {
  try {
    const articles = await getPublishedArticles(50)
    return articles.map((a) => ({ "article-slug": a.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "article-slug": string }>
}): Promise<Metadata> {
  const { "article-slug": slug } = await params
  const article = await getArticleBySlug(slug)

  if (!article) {
    return { title: "Article not found | CricCity" }
  }

  const title = `${article.title} | CricCity`
  const description = article.summary ?? `Read the latest: ${article.title} on CricCity.`
  const url = `${SITE_URL}/news/${slug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "article",
      ...(article.published_at && { publishedTime: article.published_at }),
      ...(article.updated_at && { modifiedTime: article.updated_at }),
      ...(article.author && { authors: [article.author] }),
      ...(article.cover_image_url && {
        images: [{ url: article.cover_image_url, alt: article.title }],
      }),
    locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(article.cover_image_url && { images: [article.cover_image_url] }),
      site: TWITTER_HANDLE,
    },
  }
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ "article-slug": string }>
}) {
  const { "article-slug": slug } = await params
  const article = await getArticleBySlug(slug)

  if (!article) notFound()

  const blocks = parseArticleBody(article.body)
  const related = await getRelatedArticles(
    article.id,
    article.league_id,
    article.category,
    4
  )

  const updatedAt =
    article.updated_at && article.published_at && article.updated_at !== article.published_at
      ? article.updated_at
      : undefined

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    ...(article.summary && { description: article.summary }),
    ...(article.cover_image_url && { image: article.cover_image_url }),
    ...(article.published_at && { datePublished: article.published_at }),
    ...(article.updated_at && { dateModified: article.updated_at }),
    ...(article.author && {
      author: { "@type": "Person", name: article.author },
    }),
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/news/${slug}`,
    },
  }

  return (
    <PageWrapper>
      <Navbar />

      <div className="flex w-full px-4 sm:px-6 pt-4 pb-2">
        <BackButton
          label="Back to News"
          fallbackHref="/news"
          className="text-body font-semibold"
        />
      </div>

      <ArticleLayout
        title={article.title}
        coverImageUrl={article.cover_image_url ?? undefined}
        coverImageAlt={article.title}
        publishedAt={article.published_at ?? ""}
        updatedAt={updatedAt}
        category={article.category ?? undefined}
        author={article.author ?? undefined}
        shareUrl={`${SITE_URL}/news/${slug}`}
        tags={undefined}
        relatedArticles={related.map((r) => ({
          title: r.title,
          href: `/news/${r.slug}`,
          imageUrl: r.cover_image_url ?? undefined,
          category: r.category ?? undefined,
          date: r.published_at ? formatArticleDate(r.published_at).display : undefined,
        }))}
      >
        <ArticleBlocks blocks={blocks} />
      </ArticleLayout>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", href: "/" },
              { name: "News", href: "/news" },
              { name: article.title },
            ])
          ),
        }}
      />
    </PageWrapper>
  )
}
