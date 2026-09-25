import * as React from "react"
import { cn, focusRing } from "@/lib/utils"
import { Card } from "@/components/ui/card"

export interface TeamCardProps {
  name: string
  shortName: string
  logoUrl?: string
  href?: string
  className?: string
  compact?: boolean
}

/** Card displaying a team logo and name. Links to the team page when href is provided. */
export function TeamCard({ name, shortName, logoUrl, href, className, compact }: TeamCardProps) {
  const logoSize = compact ? "size-9" : "size-14"
  const content = (
    <Card variant="interactive" className={cn(
      "flex h-full flex-col items-center justify-start text-center",
      compact ? "min-h-0 gap-1.5 p-3" : "min-h-[168px] gap-3",
      className
    )}>
      {logoUrl ? (
        <div className={cn("flex items-center justify-center overflow-hidden", logoSize)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl} alt={`${name} logo`} width={compact ? 36 : 56} height={compact ? 36 : 56} className="size-full object-contain" />
        </div>
      ) : (
        <div className={cn("flex items-center justify-center rounded-lg border border-border bg-background-secondary font-bold text-text-muted", logoSize, compact ? "text-body-sm" : "text-h4")}>
          {shortName.slice(0, 3)}
        </div>
      )}
      <div>
        <p className={cn("font-medium text-text-primary", compact ? "text-body-sm" : "text-body")}>{name}</p>
        <p className="text-caption text-text-muted">{shortName}</p>
      </div>
    </Card>
  )

  if (href) {
    return <a href={href} className={cn("group block h-full", focusRing)}>{content}</a>
  }
  return content
}
