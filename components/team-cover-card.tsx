import Link from "next/link"
import Image from "next/image"
import { cn, focusRing } from "@/lib/utils"
import { Users } from "lucide-react"

interface TeamCoverProps {
  slug: string
  name: string
  shortName: string
  logoUrl: string | null
  city: string | null
  country: string | null
  leagues: string[]
  primaryColor: string | null
  secondaryColor: string | null
  compact?: boolean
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

function lighten(hex: string, amount: number): string {
  const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amount)
  const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amount)
  const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amount)
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
}

export function TeamCoverCard({
  slug, name, shortName, logoUrl, city, country, leagues,
  primaryColor, compact,
}: TeamCoverProps) {
  const base = primaryColor ?? "#374151"
  const light = lighten(base, 30)
  const dark = darken(base, 50)
  const bg = `linear-gradient(145deg, ${light} 0%, ${base} 45%, ${dark} 100%)`

  const accent = luminance(base) > 160 ? darken(base, 80) : lighten(base, 120)

  return (
    <Link
      href={`/teams/${slug}`}
      className={cn("group block h-full", focusRing)}
    >
      <div
        className={cn(
          "relative flex flex-col justify-between overflow-hidden rounded-xl shadow-md transition-all duration-200 ease-out hover:shadow-lg hover:scale-[1.02] active:scale-[0.99]",
          compact ? "h-[130px] p-3" : "h-full min-h-[180px] p-4"
        )}
        style={{ background: bg }}
      >
        {/* Logo watermark */}
        {logoUrl ? (
          <div className={cn("pointer-events-none absolute opacity-[0.12] transition-transform duration-300 group-hover:scale-110", compact ? "-right-3 -top-3 size-24" : "-right-4 -top-4 size-32")}>
            <Image
              src={logoUrl}
              alt={`${name} logo`}
              fill
              sizes="128px"
              className="object-contain"
              unoptimized={logoUrl.endsWith(".svg")}
            />
          </div>
        ) : (
          <div className={cn("pointer-events-none absolute flex items-center justify-center opacity-[0.08]", compact ? "-right-3 -top-3 size-24" : "-right-4 -top-4 size-32")}>
            <Users className={cn(compact ? "size-18" : "size-24", "text-white")} />
          </div>
        )}

        {/* League badges */}
        <div className="relative z-10 flex flex-wrap gap-1.5">
          {leagues.slice(0, 2).map((league) => (
            <span
              key={league}
              className="inline-block rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur-sm"
            >
              {league}
            </span>
          ))}
        </div>

        {/* Team info */}
        <div className="relative z-10 mt-auto">
          <p
            className={cn(compact ? "text-xl" : "text-2xl", "font-extrabold tracking-tight")}
            style={{ color: accent }}
          >
            {shortName}
          </p>
          <p className={cn("mt-0.5 font-medium leading-snug text-white/90 line-clamp-1", compact ? "text-xs" : "text-sm")}>
            {name}
          </p>
          {(city || country) && (
            <p className="mt-1 text-xs font-medium text-white/60">
              {[city, country].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
