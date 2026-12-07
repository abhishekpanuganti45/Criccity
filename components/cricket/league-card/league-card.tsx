import * as React from "react"
import Image from "next/image"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge, type BadgeVariant } from "@/components/ui/badge"

export interface LeagueCardStatus {
  label: string
  variant: BadgeVariant
}

export interface LeagueCardProps {
  /** League name */
  name: string
  /** URL for the league logo */
  logoUrl?: string
  /** Country or region */
  country?: string
  /** Format (e.g. "T20", "ODI", "Test") */
  format?: string
  /** Current or most recent season */
  season?: string
  /** Optional status badge (e.g. "Live", "Upcoming") */
  status?: LeagueCardStatus
  /** URL the card links to */
  href?: string
  /** CTA label (e.g. "View League") */
  ctaLabel?: string
  className?: string
}

/** Card displaying summary info for a cricket league. */
export function LeagueCard({
  name,
  logoUrl,
  country,
  format,
  season,
  status,
  href,
  ctaLabel,
  className,
}: LeagueCardProps) {
  const content = (
    <Card
      variant="interactive"
      className={cn("flex flex-col items-center gap-4 text-center", className)}
    >
      {logoUrl && (
        <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg border border-border bg-background-secondary">
          <Image
            src={logoUrl}
            alt={`${name} logo`}
            width={64}
            height={64}
            className="size-full object-contain p-1.5"
            unoptimized={logoUrl.endsWith(".svg")}
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <h3 className="text-h4 font-semibold text-text-primary">{name}</h3>

        {(country || format) && (
          <p className="text-caption text-text-muted">
            {[country, format].filter(Boolean).join(" · ")}
          </p>
        )}

        {season && (
          <p className="text-caption text-text-secondary">{season}</p>
        )}
      </div>

      {status && (
        <Badge variant={status.variant}>{status.label}</Badge>
      )}

      {ctaLabel && (
        <span
          className={cn(
            "mt-auto inline-flex h-8 items-center rounded-md px-3 text-button-sm font-medium text-brand transition-colors duration-fast ease-default hover:bg-brand-subtle",
            focusRing
          )}
        >
          {ctaLabel}
        </span>
      )}
    </Card>
  )

  if (href) {
    return (
      <a href={href} className={cn("group block", focusRing)}>
        {content}
      </a>
    )
  }

  return content
}
