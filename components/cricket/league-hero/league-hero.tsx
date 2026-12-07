"use client"

import * as React from "react"
import Image from "next/image"
import { cn, focusRing } from "@/lib/utils"
import { Container } from "@/components/layout/container"

export interface LeagueHeroAction {
  label: string
  href: string
  variant?: "primary" | "outline"
}

export interface LeagueHeroProps {
  /** League name displayed as the main heading */
  name: string
  /** Current season label (e.g. "2026") */
  season?: string
  /** Short description below the heading */
  description?: string
  /** URL for the league logo */
  logoUrl?: string
  /** Alt text for the logo */
  logoAlt?: string
  /** Optional background image URL */
  backgroundImageUrl?: string
  /** Optional accent color (CSS value) applied as a top border */
  accentColor?: string
  /** CTA buttons rendered below the description */
  actions?: LeagueHeroAction[]
  /** Additional content rendered after actions */
  children?: React.ReactNode
  className?: string
}

/** Full-width hero banner for a league landing page. */
export function LeagueHero({
  name,
  season,
  description,
  logoUrl,
  logoAlt,
  backgroundImageUrl,
  accentColor,
  actions,
  children,
  className,
}: LeagueHeroProps) {
  return (
    <section
      className={cn("relative overflow-hidden bg-background-secondary", className)}
      style={accentColor ? { borderTopWidth: 4, borderTopColor: accentColor } : undefined}
    >
      {backgroundImageUrl && (
        <Image
          src={backgroundImageUrl}
          alt={`${name} background`}
          fill
          sizes="100vw"
          className="object-cover opacity-10 dark:opacity-5"
          priority
        />
      )}

      <Container className="relative py-12 md:py-16 lg:py-20">
        <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
          {logoUrl && (
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface shadow-sm md:size-24">
              <Image
                src={logoUrl}
                alt={logoAlt ?? `${name} logo`}
                width={96}
                height={96}
                className="size-full object-contain p-2"
                unoptimized={logoUrl.endsWith(".svg")}
              />
            </div>
          )}

          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col items-center gap-2 md:flex-row">
              <h1 className="text-h1 font-extrabold tracking-tight text-text-primary md:text-display">
                {name}
              </h1>
              {season && (
                <span className="inline-flex items-center rounded-full bg-brand-subtle px-3 py-1 text-badge font-medium text-brand">
                  {season}
                </span>
              )}
            </div>

            {description && (
              <p className="max-w-2xl text-pretty text-body-lg text-text-secondary">
                {description}
              </p>
            )}

            {actions && actions.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                {actions.map((action) => (
                  <a
                    key={action.label}
                    href={action.href}
                    className={cn(
                      "inline-flex h-10 items-center justify-center rounded-md px-5 text-button font-medium transition-colors duration-fast ease-default",
                      action.variant === "outline"
                        ? "border border-border bg-transparent text-text-primary hover:bg-surface-hover active:bg-surface-active"
                        : "bg-brand text-brand-text hover:bg-brand-hover active:bg-brand-active",
                      focusRing
                    )}
                  >
                    {action.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {children && <div className="mt-6">{children}</div>}
      </Container>
    </section>
  )
}
