import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface PageHeroProps {
  title: string
  subtitle?: string
  icon?: LucideIcon
  /** Decorative orb color classes, e.g. "bg-indigo-500/40" */
  orbA?: string
  orbB?: string
  children?: React.ReactNode
}

/**
 * Rich gradient header band for listing / landing pages.
 * Renders the page's single visible <h1> on a "floodlit" mesh panel.
 */
export function PageHero({
  title,
  subtitle,
  icon: Icon,
  orbA = "bg-indigo-500/40",
  orbB = "bg-cyan-400/25",
  children,
}: PageHeroProps) {
  return (
    <section className="px-2 pt-2 sm:px-4 lg:px-6">
      <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-3xl mesh-hero px-6 py-10 sm:px-10 sm:py-12 md:py-14">
        <div className={cn("orb -left-16 -top-20 size-56", orbA)} />
        <div className={cn("orb -top-10 right-0 size-56", orbB)} />

        <div className="relative z-10 flex flex-col items-start gap-4">
          {Icon && (
            <span className="flex size-12 items-center justify-center rounded-2xl chip-glass text-white">
              <Icon className="size-6" aria-hidden="true" />
            </span>
          )}
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="max-w-2xl text-pretty text-sm text-slate-300 sm:text-base">
              {subtitle}
            </p>
          )}
          {children}
        </div>
      </div>
    </section>
  )
}
