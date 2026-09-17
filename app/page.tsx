import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Trophy, Users, MapPin, Newspaper, BookOpen, BarChart3, Cake, TrendingUp, Globe, CalendarDays, HelpCircle, Medal } from "lucide-react"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn, focusRing } from "@/lib/utils"
import { getLatestPosts } from "@/lib/posts"
import { getAllLeagues } from "@/lib/supabase/league-queries"
import { getAllTeams } from "@/lib/supabase/team-queries"
import { getAllVenues } from "@/lib/supabase/venue-queries"
import type { Metadata } from "next"
import { SITE_URL, SITE_NAME } from "@/lib/constants"

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
}

const features = [
  {
    title: "League Standings",
    desc: "Live points tables with net run rate, bonus points and playoff qualification tracking across every league.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 6 9 6 9Z" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 18 9 18 9Z" />
        <path d="M4 22h16" />
        <path d="M10 22V9" />
        <path d="M14 22V9" />
        <path d="M18 9a6 6 0 0 0-12 0" />
      </svg>
    ),
  },
  {
    title: "Head to Head",
    desc: "Compare any two teams or players instantly with detailed historical stats and matchup records.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M12 3v18" />
        <path d="M5 7l-3 3 3 3" />
        <path d="M19 7l3 3-3 3" />
        <path d="M2 10h7M15 10h7" />
      </svg>
    ),
  },
  {
    title: "Toss Stats",
    desc: "Dive into toss-win patterns and how the coin flip shapes match outcomes across venues.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10M9.5 9.5h3.5a1.5 1.5 0 0 1 0 3H10a1.5 1.5 0 0 0 0 3h4" />
      </svg>
    ),
  },
  {
    title: "Venue Insights",
    desc: "Explore every stadium with match history, win percentages, highest scores and venue-specific records.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    title: "Match Scorecards",
    desc: "Ball-by-ball scorecards with batting, bowling and partnership breakdowns for every match.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
        <path d="M8 13h8M8 17h5" />
      </svg>
    ),
  },
]

export const revalidate = 86400

export default async function HomePage() {
  const latestPosts = getLatestPosts(3)
  const [leagues, teams, venues] = await Promise.all([
    getAllLeagues(),
    getAllTeams(),
    getAllVenues(),
  ])

  return (
    <PageWrapper>
      <Navbar />

      {/* Hero */}
      <Section className="py-16 md:py-24">
        <Container className="text-center">
          <span className="inline-flex items-center rounded-full border border-border bg-brand-subtle px-4 py-1.5 text-overline font-semibold uppercase tracking-widest text-text-secondary">
            Your home for cricket
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-h1 font-extrabold tracking-tight text-text-primary md:text-display">
            Everything cricket, all in one city.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-pretty text-body-lg text-text-secondary">
            From league standings and head-to-head battles to toss insights, venue stats and full scorecards. CricCity brings the game closer to you.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#explore"
              className={cn(
                "inline-flex h-12 items-center justify-center rounded-md bg-brand px-6 text-button-lg font-medium text-brand-text transition-colors duration-fast ease-default hover:bg-brand-hover active:bg-brand-active",
                focusRing
              )}
            >
              Start Exploring
            </a>
            <a
              href="#features"
              className={cn(
                "inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-button-lg font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover active:bg-surface-active",
                focusRing
              )}
            >
              View Features
            </a>
          </div>
          {/* Quick Nav */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {[
              { label: "Leagues", href: "/leagues", icon: Trophy },
              { label: "Teams", href: "/teams", icon: Users },
              { label: "Venues", href: "/venues", icon: MapPin },
              { label: "News", href: "/news", icon: Newspaper },
              { label: "Blog", href: "/blog", icon: BookOpen },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn("group block", focusRing)}
              >
                <Card variant="interactive" className="flex size-20 flex-col items-center justify-center gap-1.5 p-2 sm:size-24">
                  <item.icon className="size-5 text-brand sm:size-6" aria-hidden="true" />
                  <span className="text-caption font-semibold text-text-primary sm:text-body-sm">{item.label}</span>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* Explore CricCity */}
      <Section id="explore" className="bg-background-secondary">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-overline font-semibold uppercase tracking-widest text-text-muted">
              Start exploring
            </span>
            <h2 className="mt-2 text-h1 font-bold tracking-tight text-text-primary">
              Explore CricCity
            </h2>
          </div>

          {/* Leagues row */}
          {leagues.length > 0 && (
            <div className="mt-10">
              <div className="flex items-center justify-between gap-4">
                <h3 className="flex items-center gap-2 text-h3 font-bold text-text-primary">
                  <Trophy className="size-5 text-brand" aria-hidden="true" />
                  Leagues
                </h3>
                <Link
                  href="/leagues"
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-transparent px-3 py-1.5 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                    focusRing
                  )}
                >
                  View all
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {leagues.map((league) => (
                  <Link
                    key={league.id}
                    href={`/leagues/${league.slug}`}
                    className={cn("group block shrink-0", focusRing)}
                  >
                    <Card variant="interactive" className="flex w-72 items-center gap-3 p-2.5 sm:w-80">
                      {league.logo_url ? (
                        <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md">
                          <Image
                            src={league.logo_url}
                            alt={league.name}
                            fill
                            className="object-contain p-4 transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary">
                          <Trophy className="size-6 text-text-muted" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-body font-semibold text-text-primary line-clamp-1">{league.name}</span>
                        {league.country && (
                          <span className="text-caption text-text-muted">{league.country}</span>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Teams row */}
          {teams.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between gap-4">
                <h3 className="flex items-center gap-2 text-h3 font-bold text-text-primary">
                  <Users className="size-5 text-brand" aria-hidden="true" />
                  Teams
                </h3>
                <Link
                  href="/teams"
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-transparent px-3 py-1.5 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                    focusRing
                  )}
                >
                  View all
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {teams.slice(0, 12).map((team) => (
                  <Link
                    key={team.id}
                    href={`/teams/${team.slug}`}
                    className={cn("group block shrink-0", focusRing)}
                  >
                    <Card variant="interactive" className="flex w-72 items-center gap-3 p-2.5 sm:w-80">
                      {team.logo_url ? (
                        <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md">
                          <Image
                            src={team.logo_url}
                            alt={team.name}
                            fill
                            className="object-contain p-4 transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary">
                          <Users className="size-6 text-text-muted" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-body font-semibold text-text-primary line-clamp-1">{team.name}</span>
                        <span className="text-caption text-text-muted">{team.short_name}</span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Venues row */}
          {venues.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between gap-4">
                <h3 className="flex items-center gap-2 text-h3 font-bold text-text-primary">
                  <MapPin className="size-5 text-brand" aria-hidden="true" />
                  Venues
                </h3>
                <Link
                  href="/venues"
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-transparent px-3 py-1.5 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                    focusRing
                  )}
                >
                  View all
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {venues.slice(0, 12).map((venue) => (
                  <Link
                    key={venue.id}
                    href={`/venues/${venue.slug}`}
                    className={cn("group block shrink-0", focusRing)}
                  >
                    <Card variant="interactive" className="flex w-72 items-center gap-3 p-2.5 sm:w-80">
                      {venue.image_url ? (
                        <div className="relative aspect-square size-16 shrink-0 overflow-hidden rounded-md">
                          <Image
                            src={venue.image_url}
                            alt={venue.name}
                            fill
                            className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-square size-16 shrink-0 items-center justify-center rounded-md bg-background-secondary">
                          <MapPin className="size-6 text-text-muted" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-body font-semibold text-text-primary line-clamp-1">{venue.name}</span>
                        <span className="text-caption text-text-muted">
                          {[venue.city, venue.country].filter(Boolean).join(", ")}
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* Latest Blogs */}
      {latestPosts.length > 0 && (
        <Section>
          <Container>
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-overline font-semibold uppercase tracking-widest text-text-muted">
                  From the blog
                </span>
                <h2 className="mt-2 text-h1 font-bold tracking-tight text-text-primary">
                  Explore Blogs
                </h2>
              </div>
              <Link
                href="/blog"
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
              {latestPosts.map((post) => (
                <Link href={`/blog/${post.slug}`} key={post.slug} className="group">
                  <Card variant="interactive" className="flex h-full flex-col overflow-hidden p-0">
                    {post.coverImage && (
                      <div className="relative h-40 w-full overflow-hidden">
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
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

      {/* Features */}
      <Section id="features" className="bg-background-secondary">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-h1 font-bold tracking-tight text-text-primary">
              Built for the true cricket fan
            </h2>
            <p className="mt-4 text-pretty text-body-lg text-text-secondary">
              Powerful features that keep you connected to the game you love.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} variant="flat" className="flex flex-col gap-4 transition-colors duration-moderate ease-default hover:border-border-strong">
                <div className="flex size-10 items-center justify-center rounded-lg bg-brand-subtle text-brand">
                  {f.icon}
                </div>
                <h3 className="text-h4 font-semibold text-text-primary">{f.title}</h3>
                <p className="text-body text-text-secondary">
                  {f.desc}
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* Coming Soon */}
      <Section className="bg-background-secondary">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="warning" className="bg-warning-subtle text-warning-text">
              Coming Soon
            </Badge>
            <h2 className="mt-4 text-balance text-h1 font-bold tracking-tight text-text-primary">
              What&apos;s next for CricCity
            </h2>
            <p className="mt-4 text-pretty text-body-lg text-text-secondary">
              We&apos;re building new features to bring you even closer to the game.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BarChart3,
                title: "Detailed Toss Stats",
                desc: "Deep dive into toss-win correlations, venue-specific toss patterns, and how the coin flip shapes match outcomes.",
                accent: "bg-blue-50 text-blue-600",
              },
              {
                icon: Cake,
                title: "Cricketers' Birthdays",
                desc: "Never miss a cricket birthday — daily highlights of past and present stars born on this day.",
                accent: "bg-pink-50 text-pink-600",
              },
              {
                icon: TrendingUp,
                title: "Advanced Stats",
                desc: "Strike rates by phase, death-over economy, powerplay dominance, and more granular player analytics.",
                accent: "bg-emerald-50 text-emerald-600",
              },
              {
                icon: Globe,
                title: "ICC Rankings",
                desc: "Live ICC player and team rankings across all formats — batting, bowling, and all-rounder charts.",
                accent: "bg-violet-50 text-violet-600",
              },
              {
                icon: CalendarDays,
                title: "Cricket Calendar",
                desc: "A unified calendar of upcoming series, tournaments, and match days across every league and format.",
                accent: "bg-amber-50 text-amber-600",
              },
              {
                icon: HelpCircle,
                title: "Cricket Quizzes",
                desc: "Test your cricket knowledge with daily trivia, stat-based puzzles, and themed quiz challenges.",
                accent: "bg-cyan-50 text-cyan-600",
              },
              {
                icon: Medal,
                title: "Fan Leaderboard",
                desc: "Compete with fellow fans — earn points through quizzes, predictions, and community engagement.",
                accent: "bg-orange-50 text-orange-600",
              },
            ].map((feature) => (
              <Card key={feature.title} variant="flat" className="group relative flex flex-col gap-4 overflow-hidden transition-all duration-moderate ease-default hover:border-border-strong hover:shadow-sm">
                <div className="flex items-start justify-between">
                  <div className={cn("flex size-11 items-center justify-center rounded-xl", feature.accent)}>
                    <feature.icon className="size-5" />
                  </div>
                  <span className="rounded-full bg-background-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Soon
                  </span>
                </div>
                <h3 className="text-h4 font-semibold text-text-primary">{feature.title}</h3>
                <p className="text-body-sm text-text-secondary leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* Community CTA */}
      <Section id="community">
        <Container className="max-w-4xl">
          <div className="rounded-xl bg-brand px-8 py-14 text-center md:px-16 md:py-20">
            <h2 className="text-balance text-h1 font-bold tracking-tight text-brand-text md:text-display">
              Ready to enter CricCity?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-body-lg text-brand-text/70">
              Explore leagues, compare teams, and dive into match stats across SA20, ILT20 and more.
            </p>
            <a
              href="/leagues"
              className={cn(
                "mt-8 inline-flex h-12 items-center justify-center rounded-md bg-surface px-6 text-button-lg font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                focusRing
              )}
            >
              Explore Leagues
            </a>
          </div>
        </Container>
      </Section>

      <Footer />
    </PageWrapper>
  )
}
