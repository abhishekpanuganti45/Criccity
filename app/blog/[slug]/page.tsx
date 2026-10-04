import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import { useMDXComponents as getMDXComponents } from "@/mdx-components"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { BackButton } from "@/components/ui/back-button"
import { ArticleLayout } from "@/components/article"
import { breadcrumbJsonLd, articleJsonLd, faqJsonLd } from "@/lib/seo"
import { SITE_URL, SITE_NAME } from "@/lib/constants"
import { getAllSlugs, getPostMeta, getPostContent, getRelatedPosts } from "@/lib/posts"
export const revalidate = 1728000

const mdxComponents = getMDXComponents({})

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const meta = getPostMeta(slug)
  if (!meta) return {}
  const ogCover = meta.coverImage && !meta.coverImage.endsWith(".svg") ? meta.coverImage : null
  const ogImageUrl = ogCover
    ? (ogCover.startsWith("http") ? ogCover : `${SITE_URL}${ogCover}`)
    : `${SITE_URL}/opengraph-image.png`
  const ogImages = [{ url: ogImageUrl, width: 1200, height: 630, alt: meta.title }]

  return {
    title: `${meta.title} | CricCity`,
    description: meta.description,
    alternates: { canonical: `${SITE_URL}/blog/${slug}` },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `${SITE_URL}/blog/${slug}`,
      siteName: SITE_NAME,
      type: "article",
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: ogImages,
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const meta = getPostMeta(slug)
  if (!meta) notFound()

  const content = getPostContent(slug)
  if (!content) notFound()

  const relatedPosts = getRelatedPosts(slug, 3)

  return (
    <PageWrapper>
      <Navbar />

      <div className="flex w-full px-4 sm:px-6 pt-2 pb-2">
        <BackButton
          label="Back to Blog"
          fallbackHref="/blog"
          className="text-body font-semibold"
        />
      </div>

      <ArticleLayout
        title={meta.title}
        coverImageUrl={meta.coverImage}
        coverImageAlt={meta.title}
        publishedAt={meta.date}
        updatedAt={meta.updatedDate}
        category={meta.category}
        author={meta.author}
        shareUrl={`${SITE_URL}/blog/${slug}`}
        tags={meta.tags}
        relatedArticles={relatedPosts.map((post) => ({
          title: post.title,
          href: `/blog/${post.slug}`,
        }))}
      >
        <div
          className="prose prose-lg max-w-none
            prose-headings:font-black prose-headings:text-text-primary
            prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
            prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-3
            prose-p:text-text-secondary prose-p:leading-relaxed
            prose-a:text-brand prose-a:no-underline hover:prose-a:underline
            prose-strong:text-text-primary
            prose-li:text-text-secondary
            prose-blockquote:border-l-4 prose-blockquote:border-brand
            prose-blockquote:bg-brand-subtle prose-blockquote:py-1 prose-blockquote:px-4
            prose-blockquote:not-italic prose-blockquote:text-text-secondary
            prose-img:max-w-full prose-img:h-auto prose-img:rounded-lg
            prose-pre:overflow-x-auto prose-pre:max-w-full
            prose-hr:border-border"
        >
          <MDXRemote
            source={content}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
            components={mdxComponents}
          />
        </div>
      </ArticleLayout>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", href: "/" },
              { name: "Blog", href: "/blog" },
              { name: meta.title },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({
              title: meta.title,
              description: meta.description,
              slug,
              date: meta.date,
              updatedDate: meta.updatedDate,
              author: meta.author,
              coverImage: meta.coverImage,
            })
          ),
        }}
      />
      {meta.faq && meta.faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(meta.faq)) }}
        />
      )}
    </PageWrapper>
  )
}
