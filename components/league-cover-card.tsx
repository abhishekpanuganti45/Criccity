import Link from "next/link"
import { cn, focusRing } from "@/lib/utils"

interface LeagueCoverProps {
  slug: string
  name: string
  shortName: string
  country: string | null
  format: string | null
}

const LEAGUE_COLORS: Record<string, string> = {
  sa20: "#00A651",
  ilt20: "#1B5EB8",
  lpl: "#E31837",
  mlc: "#002B5C",
  npl: "#003DA5",
  "european-t20-premier-league": "#0055A4",
  "the-hundred": "#6B2D8B",
}

const DEFAULT_COLOR = "#374151"

function lighten(hex: string, amount: number): string {
  const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amount)
  const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amount)
  const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amount)
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
}

function darken(hex: string, amount: number): string {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amount)
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amount)
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amount)
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function CricketPattern({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="100" cy="100" r="80" stroke="white" strokeWidth="2" />
      <path d="M100 20 Q120 100 100 180" stroke="white" strokeWidth="1.5" fill="none" />
      <path d="M100 20 Q80 100 100 180" stroke="white" strokeWidth="1.5" fill="none" />
      <path d="M28 60 Q100 80 172 60" stroke="white" strokeWidth="1.2" fill="none" />
      <path d="M28 140 Q100 120 172 140" stroke="white" strokeWidth="1.2" fill="none" />
    </svg>
  )
}

export function LeagueCoverCard({ slug, name, shortName, country, format }: LeagueCoverProps) {
  const base = LEAGUE_COLORS[slug] ?? DEFAULT_COLOR
  const light = lighten(base, 30)
  const dark = darken(base, 50)
  const bg = `linear-gradient(145deg, ${light} 0%, ${base} 45%, ${dark} 100%)`
  const accent = luminance(base) > 160 ? darken(base, 80) : lighten(base, 120)

  return (
    <Link
      href={`/leagues/${slug}`}
      className={cn("group block h-full", focusRing)}
    >
      <div
        className="relative flex h-full min-h-[180px] flex-col justify-between overflow-hidden rounded-xl p-5 shadow-md transition-all duration-200 ease-out hover:shadow-lg hover:scale-[1.02] active:scale-[0.99]"
        style={{ background: bg }}
      >
        <CricketPattern
          className="pointer-events-none absolute -right-6 -top-6 size-40 rotate-12 opacity-[0.07] transition-transform duration-300 group-hover:rotate-[20deg] group-hover:scale-110"
        />

        {/* Format badge */}
        <div className="relative z-10 flex items-start justify-between">
          <span
            className={cn(
              "inline-block rounded-md bg-white/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white/90 backdrop-blur-sm"
            )}
          >
            {format === "100b" ? "100-Ball" : format ?? "T20"}
          </span>
        </div>

        {/* League info */}
        <div className="relative z-10 mt-auto">
          <p
            className="text-3xl font-extrabold tracking-tight"
            style={{ color: accent }}
          >
            {shortName}
          </p>
          <p className="mt-1 text-sm font-medium leading-snug text-white/90 line-clamp-2">
            {name}
          </p>
          {country && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-white/60">
              <svg viewBox="0 0 16 16" fill="currentColor" className="size-3 shrink-0">
                <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm5.9 7H11a13 13 0 0 0-1.2-4.5A6 6 0 0 1 13.9 7ZM8 14c-.7 0-1.8-1.7-2-5h4c-.2 3.3-1.3 5-2 5ZM6 7c.2-3.3 1.3-5 2-5s1.8 1.7 2 5H6ZM6.2 2.5A13 13 0 0 0 5 7H2.1a6 6 0 0 1 4.1-4.5ZM2.1 9H5a13 13 0 0 0 1.2 4.5A6 6 0 0 1 2.1 9Zm7.7 4.5A13 13 0 0 0 11 9h2.9a6 6 0 0 1-4.1 4.5Z" />
              </svg>
              {country}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
