"use client"

import Image from "next/image"
import { cn } from "@/lib/utils"
import { Container } from "@/components/layout/container"

export interface LeagueCompactHeaderProps {
  name: string
  shortName?: string
  logoUrl?: string
  season?: string
  accentColor?: string
}

export function LeagueCompactHeader({
  name,
  shortName,
  logoUrl,
  season,
  accentColor,
}: LeagueCompactHeaderProps) {
  return (
    <div
      className="border-b border-border bg-surface"
      style={accentColor ? { borderTopWidth: 3, borderTopColor: accentColor } : undefined}
    >
      <Container>
        <div className="flex items-center gap-3 py-3">
          {logoUrl ? (
            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background-secondary">
              <Image
                src={logoUrl}
                alt={`${name} logo`}
                width={36}
                height={36}
                className="size-full object-contain p-1"
                unoptimized={logoUrl.endsWith(".svg")}
              />
            </div>
          ) : (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background-secondary text-body font-bold text-text-muted">
              {(shortName ?? name).slice(0, 3)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-body-lg font-semibold text-text-primary">
              {name}
            </h1>
          </div>

          {season && (
            <span className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-caption font-medium",
              "bg-brand/10 text-brand"
            )}>
              {season}
            </span>
          )}
        </div>
      </Container>
    </div>
  )
}
