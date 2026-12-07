import * as React from "react"
import Image from "next/image"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface LeagueNewsCardProps {
  /** Article headline */
  headline: string
  /** Short summary / excerpt (max ~2 lines) */
  summary?: string
  /** Featured image URL */
  imageUrl?: string
  /** Alt text for the featured image */
  imageAlt?: string
  /** Category label (e.g. "Transfer News", "Match Report") */
  category?: string
  /** Published date as a display string */
  date?: string
  /** Author name */
  author?: string
  /** URL the card links to */
  href?: string
  /** "Read more" link label (default: "Read more") */
  readMoreLabel?: string
  className?: string
}

/** News article card with featured image, category badge, headline, summary, and metadata. Follows docs/COMPONENT_GUIDELINES.md § 4 News Card. */
export function LeagueNewsCard({
  headline,
  summary,
  imageUrl,
  imageAlt,
  category,
  date,
  author,
  href,
  readMoreLabel = "Read more",
  className,
}: LeagueNewsCardProps) {
  const content = (
    <Card variant="interactive" className={cn("flex h-full flex-col overflow-hidden p-0", className)}>
      {imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden">
          <Image
            src={imageUrl}
            alt={imageAlt ?? headline}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
            loading="lazy"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2 p-4 md:p-5">
        {category && (
          <span className="text-overline font-semibold uppercase tracking-widest text-brand">
            {category}
          </span>
        )}

        <h3 className="line-clamp-2 text-h3 font-semibold text-text-primary">
          {headline}
        </h3>

        {summary && (
          <p className="line-clamp-2 text-body-sm text-text-secondary">
            {summary}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-2 text-caption text-text-muted">
          {author && <span>{author}</span>}
          {author && date && <span aria-hidden="true">·</span>}
          {date && <time>{date}</time>}
        </div>

        {href && (
          <span className="mt-1 text-button-sm font-medium text-brand transition-colors duration-fast ease-default group-hover:text-brand-hover">
            {readMoreLabel} &rarr;
          </span>
        )}
      </div>
    </Card>
  )

  if (href) {
    return (
      <a href={href} className={cn("group block h-full", focusRing)}>
        {content}
      </a>
    )
  }

  return content
}
