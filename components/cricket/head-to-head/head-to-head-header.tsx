import { TeamLogo } from "@/components/cricket/team-logo/team-logo"
import { cn } from "@/lib/utils"

interface TeamInfo {
  name: string
  short_name: string
  logo_url: string | null
}

export function HeadToHeadHeader({
  teamA,
  teamB,
  format,
  competition,
}: {
  teamA: TeamInfo
  teamB: TeamInfo
  format?: string
  competition?: string
}) {
  return (
    <div className="flex flex-col items-center gap-6 py-6 sm:py-8">
      <div className="flex w-full items-center justify-center gap-4 sm:gap-8">
        {/* Team A */}
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <TeamLogo
            name={teamA.name}
            shortName={teamA.short_name}
            logoUrl={teamA.logo_url}
            containerClassName="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary sm:size-20"
            fallbackClassName="flex size-16 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-h4 font-semibold text-text-muted sm:size-20 sm:text-h3"
            imgClassName="size-full object-contain p-1"
            imgWidth={80}
            imgHeight={80}
          />
          <h2 className="text-center text-body font-bold text-text-primary sm:text-h4">
            {teamA.short_name}
          </h2>
        </div>

        {/* VS */}
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-background-secondary text-body font-bold text-text-muted sm:size-14 sm:text-h4">
          VS
        </div>

        {/* Team B */}
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <TeamLogo
            name={teamB.name}
            shortName={teamB.short_name}
            logoUrl={teamB.logo_url}
            containerClassName="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background-secondary sm:size-20"
            fallbackClassName="flex size-16 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary text-h4 font-semibold text-text-muted sm:size-20 sm:text-h3"
            imgClassName="size-full object-contain p-1"
            imgWidth={80}
            imgHeight={80}
          />
          <h2 className="text-center text-body font-bold text-text-primary sm:text-h4">
            {teamB.short_name}
          </h2>
        </div>
      </div>

      {(format || competition) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {format && (
            <span className={cn(
              "inline-flex items-center rounded-md bg-brand-subtle px-2.5 py-1 text-caption font-medium text-brand"
            )}>
              {format}
            </span>
          )}
          {competition && (
            <span className="inline-flex items-center rounded-md bg-background-secondary px-2.5 py-1 text-caption font-medium text-text-secondary">
              {competition}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
