import * as React from "react"
import Image from "next/image"
import { MapPin } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface VenueCardProps {
  name: string
  city: string
  country?: string
  capacity?: string
  imageUrl?: string
  href?: string
  className?: string
  priority?: boolean
}

/** Card displaying venue info with optional image. */
export function VenueCard({ name, city, country, capacity, imageUrl, href, className, priority = false }: VenueCardProps) {
  const content = (
    <Card variant="interactive" className={cn("flex h-full items-center gap-3 overflow-hidden p-2.5 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0", className)}>
      {imageUrl ? (
        <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md sm:size-auto sm:aspect-video sm:rounded-none">
          <Image src={imageUrl} alt={name} fill sizes="(max-width: 640px) 64px, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]" loading={priority ? "eager" : "lazy"} priority={priority} />
        </div>
      ) : (
        <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary sm:size-auto sm:aspect-video sm:rounded-none">
          <MapPin className="size-6 text-text-muted sm:size-8" aria-hidden="true" />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:gap-1 sm:p-4">
        <h3 className="text-body font-semibold text-text-primary line-clamp-1 sm:text-h4 sm:line-clamp-none">{name}</h3>
        <p className="text-caption text-text-muted">
          {[city, country].filter(Boolean).join(", ")}
        </p>
        {capacity && <p className="text-caption text-text-muted">Capacity: {capacity}</p>}
      </div>
    </Card>
  )

  if (href) {
    return <a href={href} className={cn("group block h-full", focusRing)}>{content}</a>
  }
  return content
}
