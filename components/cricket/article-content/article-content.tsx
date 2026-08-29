import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Calendar, Clock, User, RefreshCw } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Divider } from "@/components/ui/divider"
import { ShareButtons } from "@/components/article/share-buttons"
import type { ContentBlock } from "@/lib/news-content"

export interface RelatedArticle {
  title: string
  href: string
  imageUrl?: string
  category?: string
  date?: string
}

export interface ArticleContentProps {
  category?: string
  headline: string
  featuredImageUrl?: string
  featuredImageAlt?: string
  publishedDate: string
  publishedTime?: string
  updatedDate?: string
  author?: string
  readingTime?: string
  blocks: ContentBlock[]
  tags?: string[]
  shareUrl?: string
  relatedArticles?: RelatedArticle[]
  className?: string
}

function renderInlineHtml(text: string) {
  const parts: React.ReactNode[] = []
  const regex = /\[([^\]]+)\]\(([^)]+)\)|(\*\*(.+?)\*\*)|(\*(.+?)\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    if (match[1] && match[2]) {
      parts.push(
        <a
          key={match.index}
          href={match[2]}
          className="font-medium text-brand underline decoration-brand/30 underline-offset-2 transition-colors duration-fast hover:text-brand-hover hover:decoration-brand"
        >
          {match[1]}
        </a>
      )
    } else if (match[3]) {
      parts.push(
        <strong key={match.index} className="font-bold text-text-primary">
          {match[4]}
        </strong>
      )
    } else if (match[5]) {
      parts.push(<em key={match.index}>{match[6]}</em>)
    }

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length > 0 ? parts : text
}

function ArticleHeader({
  category,
  headline,
  featuredImageUrl,
  featuredImageAlt,
  publishedDate,
  publishedTime,
  updatedDate,
  author,
  readingTime,
}: Pick<
  ArticleContentProps,
  | "category"
  | "headline"
  | "featuredImageUrl"
  | "featuredImageAlt"
  | "publishedDate"
  | "publishedTime"
  | "updatedDate"
  | "author"
  | "readingTime"
>) {
  return (
    <header className="flex flex-col gap-4">
      {category && (
        <Badge variant="primary" className="w-fit">
          {category}
        </Badge>
      )}

      <h1 className="text-h1 font-bold leading-tight text-text-primary md:text-display md:font-extrabold">
        {headline}
      </h1>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-text-muted">
        {author && (
          <span className="flex items-center gap-1.5">
            <User className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-text-secondary">{author}</span>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Calendar className="size-3.5" aria-hidden="true" />
          <time>{publishedDate}{publishedTime ? ` at ${publishedTime}` : ""}</time>
        </span>
        {readingTime && (
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            <span>{readingTime}</span>
          </span>
        )}
        {updatedDate && (
          <span className="flex items-center gap-1.5">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Updated {updatedDate}</span>
          </span>
        )}
      </div>

      {featuredImageUrl && (
        <div className="relative mt-2 aspect-video w-full overflow-hidden rounded-xl">
          <Image
            src={featuredImageUrl}
            alt={featuredImageAlt ?? headline}
            fill
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover"
            priority
          />
        </div>
      )}
    </header>
  )
}

function ArticleBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="flex max-w-prose flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "heading":
            if (block.level === 3) {
              return (
                <h3 key={i} className="text-h3 font-semibold text-text-primary">
                  {block.text}
                </h3>
              )
            }
            return (
              <h2 key={i} className="text-h2 font-bold text-text-primary">
                {block.text}
              </h2>
            )

          case "paragraph":
            return (
              <p key={i} className="text-body-lg leading-relaxed text-text-secondary">
                {renderInlineHtml(block.text)}
              </p>
            )

          case "quote":
            return (
              <blockquote
                key={i}
                className="border-l-[3px] border-brand py-1 pl-4 text-body-lg italic text-text-secondary"
              >
                <p>{block.text}</p>
                {block.attribution && (
                  <cite className="mt-2 block text-body-sm font-medium not-italic text-text-muted">
                    — {block.attribution}
                  </cite>
                )}
              </blockquote>
            )

          case "list":
            if (block.ordered) {
              return (
                <ol key={i} className="flex flex-col gap-2 pl-5 text-body-lg text-text-secondary list-decimal">
                  {block.items.map((item, j) => (
                    <li key={j} className="pl-1">{renderInlineHtml(item)}</li>
                  ))}
                </ol>
              )
            }
            return (
              <ul key={i} className="flex flex-col gap-2 pl-5 text-body-lg text-text-secondary list-disc">
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">{renderInlineHtml(item)}</li>
                ))}
              </ul>
            )

          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-body-sm" role="table">
                  <thead>
                    <tr className="border-b border-border bg-background-secondary">
                      {block.headers.map((header, j) => (
                        <th
                          key={j}
                          scope="col"
                          className="px-4 py-2.5 text-left text-table-header font-semibold uppercase tracking-wider text-text-muted"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className="border-b border-border last:border-0 transition-colors hover:bg-surface-hover"
                      >
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={cn(
                              "px-4 py-2.5 text-table-cell",
                              ci === 0
                                ? "font-medium text-text-primary"
                                : "text-text-secondary"
                            )}
                          >
                            {renderInlineHtml(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )

          case "image":
            return (
              <figure key={i} className="flex flex-col gap-2">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 720px"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                {block.caption && (
                  <figcaption className="text-center text-caption text-text-muted">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            )

          case "separator":
            return <Divider key={i} className="my-2" />

          default:
            return null
        }
      })}
    </div>
  )
}

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-caption font-medium text-text-muted">Tags:</span>
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex h-7 items-center rounded-md border border-border px-2.5 text-caption font-medium text-text-secondary transition-colors duration-fast ease-default hover:bg-surface-hover"
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

function RelatedArticleCard({ article }: { article: RelatedArticle }) {
  return (
    <Link href={article.href} className={cn("group block", focusRing)}>
      <Card
        variant="interactive"
        className="flex h-full flex-col overflow-hidden !p-0"
      >
        {article.imageUrl && (
          <div className="relative aspect-video w-full overflow-hidden">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
              loading="lazy"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1.5 p-3 md:p-4">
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

export function ArticleContent({
  category,
  headline,
  featuredImageUrl,
  featuredImageAlt,
  publishedDate,
  publishedTime,
  updatedDate,
  author,
  readingTime,
  blocks,
  tags,
  shareUrl,
  relatedArticles,
  className,
}: ArticleContentProps) {
  return (
    <article className={cn("flex flex-col gap-8", className)}>
      <ArticleHeader
        category={category}
        headline={headline}
        featuredImageUrl={featuredImageUrl}
        featuredImageAlt={featuredImageAlt}
        publishedDate={publishedDate}
        publishedTime={publishedTime}
        updatedDate={updatedDate}
        author={author}
        readingTime={readingTime}
      />

      <ArticleBody blocks={blocks} />

      {(tags?.length || shareUrl) && (
        <>
          <Divider />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {tags && tags.length > 0 && <TagList tags={tags} />}
            {shareUrl && <ShareButtons url={shareUrl} title={headline} />}
          </div>
        </>
      )}

      {relatedArticles && relatedArticles.length > 0 && (
        <>
          <Divider />
          <section className="flex flex-col gap-4" aria-label="Related articles">
            <h2 className="text-h3 font-semibold text-text-primary">
              Related articles
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((article) => (
                <RelatedArticleCard key={article.href} article={article} />
              ))}
            </div>
          </section>
        </>
      )}
    </article>
  )
}
