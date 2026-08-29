import { cn } from "@/lib/utils"

export function CcRankBadge({
  rank,
  className,
}: {
  rank: number
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] tracking-wide",
        className
      )}
    >
      <span className="font-medium text-text-muted">CC RANK</span>
      <span className="font-bold text-text-primary">#{rank}</span>
    </span>
  )
}
