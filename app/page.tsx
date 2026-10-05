import { Suspense } from "react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, BarChart3, Cake, TrendingUp, Globe, CalendarDays, HelpCircle, Medal } from "lucide-react"
import { LeagueCoverCard } from "@/components/league-cover-card"
import { TeamCoverCard } from "@/components/team-cover-card"
import { VenueCard } from "@/components/cricket/venue-card/venue-card"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton/skeleton"
import { cn, focusRing } from "@/lib/utils"
import { getLatestPosts } from "@/lib/posts"
import { getAllLeagues } from "@/lib/supabase/league-queries"
import { getAllTeams } from "@/lib/supabase/team-queries"
import { getAllVenues } from "@/lib/supabase/venue-queries"
import { getPublishedArticles } from "@/lib/supabase/news-queries"
import type { Metadata } from "next"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"

export const metadata: Metadata = {
  description: 'Your home for cricket stats, league standings, match analysis, and fan culture across SA20, ILT20, LPL, MLC, NPL, The Hundred, and more franchise leagues worldwide.',
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: 'Cricket Stats, Leagues & Match Analysis | CricCity',
    description: 'Your home for cricket stats, league standings, match analysis, and fan culture across SA20, ILT20, LPL, MLC, NPL, and more.',
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image.png`, width: 1200, height: 630, alt: 'CricCity — Cricket Stats, Insights & Fan Culture' }],
    locale: "en_IN",
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cricket Stats, Leagues & Match Analysis | CricCity',
    description: 'Your home for cricket stats, league standings, match analysis, and fan culture.',
    images: [`${SITE_URL}/opengraph-image.png`],
    site: TWITTER_HANDLE,
  },
}


function pickDiverseTeams(teams: Awaited<ReturnType<typeof getAllTeams>>, count: number) {
  const byLeague = new Map<string, typeof teams>()
  for (const t of teams) {
    const league = t.leagues[0] ?? "other"
    if (!byLeague.has(league)) byLeague.set(league, [])
    byLeague.get(league)!.push(t)
  }
  const picked: typeof teams = []
  const leagueKeys = Array.from(byLeague.keys())
  let round = 0
  while (picked.length < count && round < 10) {
    for (const key of leagueKeys) {
      const pool = byLeague.get(key)!
      if (round < pool.length) {
        picked.push(pool[round])
        if (picked.length >= count) break
      }
    }
    round++
  }
  return picked
}

export const revalidate = 259200

/* ---------- Skeleton fallbacks ---------- */


function TeamsSkeleton() {
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

function VenuesSkeleton() {
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-52 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

function NewsSkeleton() {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} variant="card" className="h-72 rounded-xl" />
      ))}
    </div>
  )
}

/* ---------- Async data sections ---------- */


function SectionHead({ title, href, accent = "bg-grad-brand" }: { title: string; href: string; accent?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className={cn("h-7 w-1.5 rounded-full", accent)} aria-hidden="true" />
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-text-primary md:text-3xl">{title}</h2>
      </div>
      <Link
        href={href}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-body-sm font-semibold text-text-primary transition-all duration-fast ease-default hover:border-brand/40 hover:bg-brand/5 hover:text-brand",
          focusRing
        )}
      >
        View all
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </div>
  )
}

async function TeamsSection({ dataPromise }: { dataPromise: ReturnType<typeof getAllTeams> }) {
  const teams = await dataPromise
  if (teams.length === 0) return null

  return (
    <div className="mt-12">
      <SectionHead title="Teams" href="/teams" accent="bg-grad-sunset" />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {pickDiverseTeams(teams, 12).map((team) => (
          <TeamCoverCard
            key={team.id}
            slug={team.slug}
            name={team.name}
            shortName={team.short_name}
            logoUrl={team.logo_url}
            city={team.city}
            country={team.country}
            leagues={team.leagues}
            primaryColor={team.primary_color}
            secondaryColor={team.secondary_color}
          />
        ))}
      </div>
    </div>
  )
}

async function VenuesSection({ dataPromise }: { dataPromise: ReturnType<typeof getAllVenues> }) {
  const venues = await dataPromise
  if (venues.length === 0) return null

  return (
    <div className="mt-12">
      <SectionHead title="Venues" href="/venues" accent="bg-grad-pitch" />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {venues.filter((v) => v.image_url).slice(0, 6).map((venue) => (
          <VenueCard
            key={venue.id}
            name={venue.name}
            city={venue.city ?? ""}
            country={venue.country ?? undefined}
            imageUrl={venue.image_url ?? undefined}
            href={`/venues/${venue.slug}`}
          />
        ))}
      </div>
    </div>
  )
}

async function NewsSection({ dataPromise }: { dataPromise: ReturnType<typeof getPublishedArticles> }) {
  const newsArticles = await dataPromise
  if (newsArticles.length === 0) return null

  return (
    <Section>
      <Container>
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-overline font-semibold uppercase tracking-widest text-text-muted">
              Latest updates
            </span>
            <h2 className="mt-2 text-h1 font-bold tracking-tight text-text-primary">
              News
            </h2>
          </div>
          <Link
            href="/news"
            className={cn(
              "hidden shrink-0 items-center gap-1.5 sm:inline-flex",
              "h-10 rounded-md border border-border bg-transparent px-4 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover active:bg-surface-active",
              focusRing
            )}
          >
            View all
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {newsArticles.map((article) => (
            <Link href={`/news/${article.slug}`} key={article.id} className="group">
              <Card variant="interactive" className="flex h-full flex-col overflow-hidden p-0">
                {article.cover_image_url && (
                  <div className="relative h-40 w-full overflow-hidden">
                    <Image
                      src={article.cover_image_url}
                      alt={article.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4 md:p-5">
                  {article.category && (
                    <Badge variant="warning" className="w-fit bg-warning-subtle text-warning-text">
                      {article.category}
                    </Badge>
                  )}
                  <h3 className="mt-3 flex-1 text-h4 font-semibold text-text-primary">
                    {article.title}
                  </h3>
                  {article.summary && (
                    <p className="mt-2 line-clamp-2 text-body-sm text-text-muted">{article.summary}</p>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/news"
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-md border border-border bg-transparent px-4 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
              focusRing
            )}
          >
            View all news
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </Section>
  )
}

/* ---------- Community CTA counts ---------- */

async function CommunityCounts({
  leagueCount,
  teamsPromise,
  venuesPromise,
}: {
  leagueCount: number
  teamsPromise: ReturnType<typeof getAllTeams>
  venuesPromise: ReturnType<typeof getAllVenues>
}) {
  const [teams, venues] = await Promise.all([teamsPromise, venuesPromise])
  return <>{leagueCount} Leagues &middot; {teams.length} Teams &middot; {venues.length} Venues</>
}

async function HeroCounts({
  teamsPromise,
  venuesPromise,
}: {
  teamsPromise: ReturnType<typeof getAllTeams>
  venuesPromise: ReturnType<typeof getAllVenues>
}) {
  const [teams, venues] = await Promise.all([teamsPromise, venuesPromise])
  return (
    <>
      <div>
        <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">{teams.length}+</p>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Teams</p>
      </div>
      <div className="h-8 w-px bg-white/10" />
      <div>
        <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">{venues.length}+</p>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Venues</p>
      </div>
    </>
  )
}

/* ---------- Page ---------- */

export default async function HomePage() {
  const latestPosts = getLatestPosts(3)

  // Start all Supabase fetches in parallel — only await leagues (LCP element)
  const leaguesPromise = getAllLeagues()
  const teamsPromise = getAllTeams()
  const venuesPromise = getAllVenues()
  const newsPromise = getPublishedArticles(6)

  const leagues = await leaguesPromise

  return (
    <PageWrapper>
      <Navbar />
      <h1 className="sr-only">CricCity — Cricket Stats, Schedules & News</h1>

      {/* ───────── Hero ───────── */}
      <section className="px-2 pt-2 sm:px-4 lg:px-6">
        <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-3xl mesh-hero px-6 py-14 sm:px-10 sm:py-16 md:px-14 md:py-20">
          <div className="orb -left-20 -top-24 size-72 bg-indigo-500/40" />
          <div className="orb right-0 top-0 size-72 bg-cyan-400/30" />
          <div className="orb -bottom-24 left-1/3 size-72 bg-fuchsia-500/25" />

          {/* Pitch seam watermark */}
          <svg className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 opacity-[0.07] lg:block" width="340" height="340" viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <circle cx="100" cy="100" r="88" stroke="white" strokeWidth="2" />
            <path d="M100 12 Q124 100 100 188" stroke="white" strokeWidth="1.5" />
            <path d="M100 12 Q76 100 100 188" stroke="white" strokeWidth="1.5" />
            <path d="M12 64 Q100 86 188 64" stroke="white" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full chip-glass px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-white/80">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              Cricket, decoded
            </span>

            <p className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
              Every T20 league.
              <br className="hidden sm:block" />{" "}
              Every stat.{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                One home.
              </span>
            </p>

            <p className="mt-5 max-w-xl text-pretty text-base text-slate-300 md:text-lg">
              Points tables, scorecards, head-to-heads and venue records across SA20, ILT20, LPL, MLC, The Hundred and more — fast, clean and always up to date.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/leagues"
                className={cn(
                  "group inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-slate-900 shadow-lift transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]",
                  focusRing
                )}
              >
                Explore leagues
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                href="/teams"
                className={cn(
                  "inline-flex h-12 items-center gap-2 rounded-xl chip-glass px-6 text-sm font-bold text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98]",
                  focusRing
                )}
              >
                Browse teams
              </Link>
            </div>

            {/* Stat strip */}
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">{leagues.length}+</p>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Leagues</p>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <Suspense fallback={<div className="h-10 w-20" />}>
                <HeroCounts teamsPromise={teamsPromise} venuesPromise={venuesPromise} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* Explore CricCity */}
      <Section id="explore" className="!pt-10 !pb-12 md:!pt-12">
        <Container>
          {/* Leagues rendered inline (not Suspense) — it's the LCP element */}
          {leagues.length > 0 && (
            <div>
              <SectionHead title="Leagues" href="/leagues" accent="bg-grad-brand" />
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {leagues.map((league) => (
                  <LeagueCoverCard
                    key={league.id}
                    slug={league.slug}
                    name={league.name}
                    shortName={league.short_name ?? league.slug.toUpperCase()}
                    country={league.country}
                    format={league.format}
                  />
                ))}
              </div>
            </div>
          )}

          <Suspense fallback={<TeamsSkeleton />}>
            <TeamsSection dataPromise={teamsPromise} />
          </Suspense>

          <Suspense fallback={<VenuesSkeleton />}>
            <VenuesSection dataPromise={venuesPromise} />
          </Suspense>
        </Container>
      </Section>

      {/* Latest Blogs */}
      {latestPosts.length > 0 && (
        <Section>
          <Container>
            <SectionHead title="Explore Blogs" href="/blog" accent="bg-grad-violet" />

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((post) => (
                <Link href={`/blog/${post.slug}`} key={post.slug} className="group">
                  <Card variant="interactive" className="flex h-full flex-col overflow-hidden p-0">
                    {post.coverImage && (
                      <div className="relative h-40 w-full overflow-hidden">
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-4 md:p-5">
                      <Badge variant="warning" className="w-fit bg-warning-subtle text-warning-text">
                        {post.category}
                      </Badge>
                      <h3 className="mt-3 flex-1 text-h4 font-semibold text-text-primary">
                        {post.title}
                      </h3>
                      <p className="mt-3 text-caption text-text-muted">{post.date}</p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            <div className="mt-8 text-center sm:hidden">
              <Link
                href="/blog"
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-md border border-border bg-transparent px-4 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                  focusRing
                )}
              >
                View all blogs
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </Section>
      )}


      {/* Latest News */}
      <Suspense fallback={
        <Section>
          <Container>
            <div className="flex items-end justify-between gap-4">
              <div>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-2 h-9 w-20" />
              </div>
            </div>
            <NewsSkeleton />
          </Container>
        </Section>
      }>
        <NewsSection dataPromise={newsPromise} />
      </Suspense>

      {/* Coming Soon */}
      <Section className="!py-0">
        <div className="py-16 md:py-24">

          <Container>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-600">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-500 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
                </span>
                In Development
              </span>
              <h2 className="mt-6 text-balance text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl md:text-5xl">
                What&apos;s next for CricCity
              </h2>
              <p className="mt-4 text-pretty text-base text-text-secondary md:text-lg">
                New features being built to bring you even closer to the game.
              </p>
            </div>

            {/* Bento grid */}
            <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: BarChart3,
                  title: "Detailed Toss Stats",
                  desc: "Toss-win correlations, venue patterns, and how the coin flip shapes outcomes.",
                  gradient: "from-blue-500 to-cyan-500",
                  glow: "bg-blue-500/20",
                  iconBg: "bg-blue-50 text-blue-600",
                  span: "sm:col-span-2 lg:col-span-1",
                },
                {
                  icon: TrendingUp,
                  title: "Advanced Analytics",
                  desc: "Strike rates by phase, death-over economy, powerplay dominance, and granular player stats.",
                  gradient: "from-emerald-500 to-teal-500",
                  glow: "bg-emerald-500/20",
                  iconBg: "bg-emerald-50 text-emerald-600",
                  span: "",
                },
                {
                  icon: Globe,
                  title: "ICC Rankings",
                  desc: "Live player and team rankings across all formats — batting, bowling, all-rounder charts.",
                  gradient: "from-violet-500 to-purple-500",
                  glow: "bg-violet-500/20",
                  iconBg: "bg-violet-50 text-violet-600",
                  span: "",
                },
                {
                  icon: CalendarDays,
                  title: "Cricket Calendar",
                  desc: "Unified calendar of series, tournaments, and match days across every league.",
                  gradient: "from-amber-500 to-orange-500",
                  glow: "bg-amber-500/20",
                  iconBg: "bg-amber-50 text-amber-600",
                  span: "",
                },
                {
                  icon: HelpCircle,
                  title: "Cricket Quizzes",
                  desc: "Test your knowledge with daily trivia, stat puzzles, and themed challenges.",
                  gradient: "from-cyan-500 to-sky-500",
                  glow: "bg-cyan-500/20",
                  iconBg: "bg-cyan-50 text-cyan-600",
                  span: "",
                },
                {
                  icon: Cake,
                  title: "Cricketers' Birthdays",
                  desc: "Daily highlights of past and present stars born on this day.",
                  gradient: "from-pink-500 to-rose-500",
                  glow: "bg-pink-500/20",
                  iconBg: "bg-pink-50 text-pink-600",
                  span: "",
                },
                {
                  icon: Medal,
                  title: "Fan Leaderboard",
                  desc: "Earn points through quizzes, predictions, and community engagement.",
                  gradient: "from-orange-500 to-red-500",
                  glow: "bg-orange-500/20",
                  iconBg: "bg-orange-50 text-orange-600",
                  span: "sm:col-span-2 lg:col-span-1",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:border-border-strong hover:shadow-md",
                    feature.span
                  )}
                >
                  {/* Hover glow */}
                  <div className={cn("pointer-events-none absolute -right-10 -top-10 size-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100", feature.glow)} />

                  {/* Gradient top line */}
                  <div className={cn("absolute left-0 right-0 top-0 h-[2px] bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100", feature.gradient)} />

                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className={cn("flex size-10 items-center justify-center rounded-xl", feature.iconBg)}>
                        <feature.icon className="size-5" />
                      </div>
                      <span className="rounded-full border border-border bg-background-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        Soon
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold text-text-primary">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-text-secondary">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </div>
      </Section>

      {/* Community CTA */}
      <Section id="community">
        <Container className="max-w-5xl">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-6 py-14 text-center sm:px-12 md:px-20 md:py-20">
            {/* Decorative glows */}
            <div className="pointer-events-none absolute -left-20 -top-20 size-60 rounded-full bg-blue-500/15 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-20 -right-20 size-60 rounded-full bg-emerald-500/15 blur-[100px]" />

            {/* Cricket stumps watermark */}
            <div className="pointer-events-none absolute bottom-0 right-6 opacity-[0.04] sm:right-12">
              <svg width="120" height="200" viewBox="0 0 180 280" fill="none">
                <rect x="40" y="30" width="8" height="250" rx="4" fill="white" />
                <rect x="86" y="30" width="8" height="250" rx="4" fill="white" />
                <rect x="132" y="30" width="8" height="250" rx="4" fill="white" />
                <rect x="30" y="40" width="56" height="6" rx="3" fill="white" />
                <rect x="94" y="40" width="56" height="6" rx="3" fill="white" />
              </svg>
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white/60">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                <Suspense fallback="Loading...">
                  <CommunityCounts leagueCount={leagues.length} teamsPromise={teamsPromise} venuesPromise={venuesPromise} />
                </Suspense>
              </div>
              <h2 className="mt-6 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                Ready to enter CricCity?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-pretty text-base text-slate-400 md:text-lg">
                Explore leagues, compare teams, and dive into match stats across SA20, ILT20 and more.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="/leagues"
                  className={cn(
                    "group inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-slate-900 shadow-lg transition-all duration-200 hover:bg-slate-100 hover:scale-[1.02] active:scale-[0.98]",
                    focusRing
                  )}
                >
                  Explore Leagues
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
                <a
                  href="/teams"
                  className={cn(
                    "inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 text-sm font-bold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/10 hover:border-white/25 active:scale-[0.98]",
                    focusRing
                  )}
                >
                  Browse Teams
                </a>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Footer />
    </PageWrapper>
  )
}
