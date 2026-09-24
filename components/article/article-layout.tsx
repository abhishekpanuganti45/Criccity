import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Calendar, User, RefreshCw, Tag } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Divider } from "@/components/ui/divider"
import { formatArticleDate } from "@/lib/article-date"
import { ShareButtons } from "./share-buttons"

export interface RelatedArticle {
  title: string
  href: string
  imageUrl?: string
  category?: string
  date?: string
}

export interface ArticleLayoutProps {
  title: string
  coverImageUrl?: string
  coverImageAlt?: string
  publishedAt: string
  updatedAt?: string
  category?: string
  league?: string
  author?: string
  shareUrl?: string
  tags?: string[]
  relatedArticles?: RelatedArticle[]
  children: React.ReactNode
  className?: string
}

function ArticleCover({
  src,
  alt,
}: {
  src: string
  alt: string
}) {
  return (
    <div className="relative w-full overflow-hidden rounded-xl aspect-video">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 720px"
        className="object-cover"
        priority
        {...(src.endsWith(".svg") && { unoptimized: true })}
      />
    </div>
  )
}

function ArticleHeader({
  title,
  category,
  league,
  publishedAt,
  updatedAt,
  author,
}: Pick<
  ArticleLayoutProps,
  | "title"
  | "category"
  | "league"
  | "publishedAt"
  | "updatedAt"
  | "author"
>) {
  return (
    <header className="flex flex-col gap-3">
      {(category || league) && (
        <div className="flex items-center gap-2">
          {category && <Badge variant="primary">{category}</Badge>}
          {league && (
            <span className="text-caption font-medium text-text-muted">{league}</span>
          )}
        </div>
      )}

      <h1 className="text-xl font-bold leading-tight text-text-primary sm:text-2xl md:text-3xl md:font-extrabold">
        {title}
      </h1>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-text-muted">
        {author && (
          <span className="flex items-center gap-1.5">
            <User className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-text-secondary">{author}</span>
          </span>
        )}
        {(() => {
          const pub = formatArticleDate(publishedAt)
          return (
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden="true" />
              <time dateTime={pub.iso}>{pub.display}</time>
            </span>
          )
        })()}
        {updatedAt && (
          <span className="flex items-center gap-1.5">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <time dateTime={formatArticleDate(updatedAt).iso}>
              Updated {formatArticleDate(updatedAt).display}
            </time>
          </span>
        )}
      </div>
    </header>
  )
}

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag className="size-3.5 text-text-muted" aria-hidden="true" />
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex h-7 items-center rounded-md border border-border px-2.5 text-caption font-medium text-text-secondary"
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

function RelatedArticleCard({ article }: { article: RelatedArticle }) {
  return (
    <Link href={article.href} className={cn("group block h-full", focusRing)}>
      <Card variant="interactive" className="flex h-full items-center gap-3 overflow-hidden p-2.5">
        {article.imageUrl ? (
          <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              sizes="64px"
              className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary">
            <Tag className="size-5 text-text-muted" aria-hidden="true" />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {article.category && (
            <span className="text-overline font-semibold uppercase tracking-widest text-brand">
              {article.category}
            </span>
          )}
          <h4 className="line-clamp-2 text-body-sm font-medium text-text-primary">
            {article.title}
          </h4>
          {article.date && (
            <span className="text-caption text-text-muted">{article.date}</span>
          )}
        </div>
      </Card>
    </Link>
  )
}

export function ArticleLayout({
  title,
  coverImageUrl,
  coverImageAlt,
  publishedAt,
  updatedAt,
  category,
  league,
  author,
  shareUrl,
  tags,
  relatedArticles,
  children,
  className,
}: ArticleLayoutProps) {
  return (
    <article className={cn("mx-auto w-full max-w-3xl px-4 sm:px-6 pt-2 pb-8 md:pt-4 md:pb-12", className)}>
      <div className="flex flex-col gap-4">
        {coverImageUrl && (
          <ArticleCover src={coverImageUrl} alt={coverImageAlt ?? title} />
        )}

        <ArticleHeader
          title={title}
          category={category}
          league={league}
          publishedAt={publishedAt}
          updatedAt={updatedAt}
          author={author}
        />

        <div className="max-w-prose">
          {children}
        </div>

        {(tags?.length || shareUrl) && (
          <>
            <Divider />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {tags && tags.length > 0 && <TagList tags={tags} />}
              {shareUrl && <ShareButtons url={shareUrl} title={title} />}
            </div>
          </>
        )}

        {relatedArticles && relatedArticles.length > 0 && (
          <>
            <Divider />
            <section className="flex flex-col gap-4" aria-label="Related articles">
              <h2 className="text-h3 font-semibold text-text-primary">Related articles</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedArticles.map((article) => (
                  <RelatedArticleCard key={article.href} article={article} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </article>
  )
}
