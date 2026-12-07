import { Suspense } from "react"
import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Divider } from "@/components/ui/divider"
import { LeaguePinnedHeader } from "@/components/cricket/league-pinned-header"
import { LeagueSwipeNav } from "@/components/cricket/league-swipe-nav"
import { cn, focusRing } from "@/lib/utils"
import { getLeagueContext } from "./_lib/get-league-context"

function formatSeasonDates(start: string | null, end: string | null): string {
  if (!start) return ""
  const fmt = (d: string) => {
    const date = new Date(d)
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  }
  if (!end) return fmt(start)
  return `${fmt(start)} – ${fmt(end)}`
}

export default async function LeagueLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const ctx = await getLeagueContext(slug)

  if (!ctx) {
    return (
      <PageWrapper>
        <Navbar />
        <Section>
          <Container className="py-20 text-center">
            <h1 className="text-h1 font-bold text-text-primary">League not found</h1>
            <p className="mt-3 text-body-lg text-text-secondary">
              The league you&apos;re looking for doesn&apos;t exist yet.
            </p>
            <Link
              href="/"
              className={cn(
                "mt-6 inline-flex h-10 items-center rounded-md bg-brand px-5 text-button font-medium text-brand-text transition-colors duration-fast hover:bg-brand-hover",
                focusRing
              )}
            >
              Back to home
            </Link>
          </Container>
        </Section>
        <Footer />
      </PageWrapper>
    )
  }

  const { league, currentSeason, basePath } = ctx

  return (
    <PageWrapper>
      <Suspense fallback={<div className="h-[188px]" aria-hidden="true" />}>
        <LeaguePinnedHeader
          leagueName={league.name}
          leagueSlug={league.slug}
          seasonLabel={currentSeason?.label ?? ""}
          seasonDates={
            currentSeason?.start_date
              ? formatSeasonDates(currentSeason.start_date, currentSeason.end_date)
              : null
          }
          basePath={basePath}
          rank={1}
          seasonSlug={currentSeason?.slug ?? ""}
          seasons={ctx.seasons.map((s) => ({
            label: s.label,
            slug: s.slug,
            dates: s.start_date ? formatSeasonDates(s.start_date, s.end_date) : null,
          }))}
        />
      </Suspense>

      <LeagueSwipeNav basePath={basePath} season={currentSeason?.slug}>
        {children}
      </LeagueSwipeNav>
      <Divider />
      <Footer />
    </PageWrapper>
  )
}
