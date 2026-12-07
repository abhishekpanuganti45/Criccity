import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import type { Metadata } from "next"
import Link from "next/link"

import { notFound } from "next/navigation"
import {
  ArrowRight,
  ExternalLink,
  Globe,
  MapPin,
  Trophy,
  Shield,
} from "lucide-react"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Tooltip } from "@/components/ui/tooltip"
import { cn, focusRing } from "@/lib/utils"
import { breadcrumbJsonLd } from "@/lib/seo"
import {
  getAllTeams,
  getTeamBySlug,
  getTeamCurrentSquad,
  getTeamSeasonHistory,
  getTeamOverallStats,
  getTeamAchievements,
  getTeamRunnersUp,
  getTeamLeagues,
  getOtherTeamsInLeagues,
} from "@/lib/supabase/team-queries"

function IconInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
    </svg>
  )
}

function IconX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function IconFacebook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
    </svg>
  )
}

function IconYouTube({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function SectionHeading({ title, className }: { title: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="h-7 w-1.5 rounded-full bg-grad-brand" aria-hidden="true" />
      <h2 className="font-display text-h3 font-extrabold tracking-tight text-text-primary sm:text-h2">{title}</h2>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd className="text-right text-body-sm font-medium text-text-primary">{value}</dd>
    </div>
  )
}

function BrandLinkRow({ label, href, icon, displayText }: { label: string; href: string; icon: React.ReactNode; displayText: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-body-sm font-medium text-brand transition-colors hover:text-brand/80"
        >
          <span className="text-brand/70">{icon}</span>
          <span>{displayText}</span>
          <ExternalLink className="size-3 text-brand/50" />
        </a>
      </dd>
    </div>
  )
}

function extractHandle(url: string): string | null {
  try {
    const path = new URL(url).pathname.replace(/\/$/, "")
    const last = path.split("/").pop()
    if (last && last.length > 0) return `@${last}`
  } catch { /* ignore */ }
  return null
}

function getPositionSuffix(pos: number): string {
  if (pos >= 11 && pos <= 13) return "th"
  const last = pos % 10
  if (last === 1) return "st"
  if (last === 2) return "nd"
  if (last === 3) return "rd"
  return "th"
}

export const revalidate = 2592000

export async function generateStaticParams() {
  try {
    const teams = await getAllTeams()
    return teams.map((t) => ({ slug: t.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) return { title: "Team not found | CricCity" }
  return {
    title: `${team.name} — Matches, Squad, Stats, Records & History | CricCity`,
    description: `${team.name} team profile with squad, fixtures, matches, statistics, records, achievements and season history on CricCity.`,
    openGraph: {
      title: `${team.name} | CricCity`,
      description: `${team.name} — squad, fixtures, results, statistics, records and season history.`,
      url: `${SITE_URL}/teams/${slug}`,
      siteName: SITE_NAME,
      type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
    },
    twitter: { card: "summary_large_image", site: TWITTER_HANDLE },
    alternates: { canonical: `${SITE_URL}/teams/${slug}` },
  }
}

export default async function TeamOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const [, seasonHistory, overallStats, achievements, runnersUp, leagues] = await Promise.all([
    getTeamCurrentSquad(team.id),
    getTeamSeasonHistory(team.id),
    getTeamOverallStats(team.id),
    getTeamAchievements(team.id),
    getTeamRunnersUp(team.id),
    getTeamLeagues(team.id),
  ])

  const otherTeams = await getOtherTeamsInLeagues(team.id, leagues.map((l) => l.id))

  return (
    <>
      <h1 className="sr-only">{team.name} — Matches, Squad, Stats, Records & History</h1>
      {/* ═══════ QUICK SUMMARY ═══════ */}
      {overallStats.matches > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
                <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">Matches</p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-text-primary">{overallStats.matches}</p>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-soft">
                <p className="text-caption font-semibold uppercase tracking-wider text-emerald-600">Won</p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-emerald-600">{overallStats.wins}</p>
              </div>
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4 shadow-soft">
                <p className="text-caption font-semibold uppercase tracking-wider text-red-600">Lost</p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-red-600">{overallStats.losses}</p>
              </div>
              <div className="rounded-2xl bg-grad-brand p-4 shadow-brand">
                <p className="text-caption font-semibold uppercase tracking-wider text-white/80">Win rate</p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-white">{overallStats.winPercentage ?? "—"}%</p>
              </div>
            </div>

            {/* Champion & runner-up badges */}
            {(achievements.length > 0 || runnersUp.length > 0) && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {achievements.length > 0 && (
                  <span className="inline-flex items-center rounded-full bg-amber-500/10 px-3 py-1 text-caption font-semibold text-amber-600">
                    <Trophy className="mr-1.5 size-3.5" />
                    {achievements.length}x Champion
                  </span>
                )}
                {runnersUp.length > 0 && (
                  <span className="inline-flex items-center rounded-full bg-slate-400/10 px-3 py-1 text-caption font-semibold text-slate-500">
                    <Shield className="mr-1.5 size-3.5" />
                    {runnersUp.length}x Runner-up
                  </span>
                )}
              </div>
            )}
          </Container>
        </Section>
      )}

      {/* ═══════ TEAM INFORMATION ═══════ */}
      <Section className="py-6 md:py-10">
        <Container>
          <SectionHeading title="Team Information" />

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {/* ── Basic Identity ── */}
            <div>
              <h3 className="mb-3 text-body-sm font-bold uppercase tracking-wider text-text-muted">Basic Identity</h3>
              <div className="overflow-hidden rounded-xl border border-border bg-surface">
                <dl className="divide-y divide-border-subtle">
                  <InfoRow label="Full Name" value={team.name} />
                  <InfoRow label="Short Name" value={team.short_name} />
                  <InfoRow label="Team Code" value={team.short_name} />
                  <InfoRow label="Country" value={team.country ?? "—"} />
                  <InfoRow label="City" value={team.city ?? "—"} />
                  {team.founded_year && <InfoRow label="Founded" value={team.founded_year} />}
                  <InfoRow label="Home Ground" value={team.home_venue?.name ?? "—"} />
                  <InfoRow label="Home City" value={team.home_venue?.city ?? "—"} />
                  {team.head_coach && <InfoRow label="Head Coach" value={team.head_coach} />}
                  {team.owner && <InfoRow label="Owner" value={team.owner} />}
                </dl>
              </div>
            </div>

            {/* ── Brand Information ── */}
            <div>
              <h3 className="mb-3 text-body-sm font-bold uppercase tracking-wider text-text-muted">Brand Information</h3>
              <div className="overflow-hidden rounded-xl border border-border bg-surface">
                <dl className="divide-y divide-border-subtle">
                  {/* Team Colors */}
                  {(team.primary_color || team.secondary_color) ? (
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-body-sm text-text-muted">Team Colors</dt>
                      <dd className="flex items-center gap-2">
                        {team.primary_color && (
                          <span
                            className="size-4 rounded-full border border-border"
                            style={{ backgroundColor: team.primary_color }}
                            title={team.primary_color}
                          />
                        )}
                        {team.secondary_color && (
                          <span
                            className="size-4 rounded-full border border-border"
                            style={{ backgroundColor: team.secondary_color }}
                            title={team.secondary_color}
                          />
                        )}
                        <span className="text-body-sm font-medium text-text-primary">
                          {[team.primary_color, team.secondary_color].filter(Boolean).join(" & ")}
                        </span>
                      </dd>
                    </div>
                  ) : (
                    <InfoRow label="Team Colors" value="—" />
                  )}

                  {/* Official Website */}
                  {team.official_website ? (
                    <BrandLinkRow
                      label="Official Website"
                      href={team.official_website}
                      icon={<Globe className="size-4" />}
                      displayText="Visit Website"
                    />
                  ) : (
                    <InfoRow label="Official Website" value="—" />
                  )}

                  {/* Instagram */}
                  {team.social_instagram ? (
                    <BrandLinkRow
                      label="Instagram"
                      href={team.social_instagram}
                      icon={<IconInstagram className="size-4" />}
                      displayText={extractHandle(team.social_instagram) ?? "Instagram"}
                    />
                  ) : (
                    <InfoRow label="Instagram" value="—" />
                  )}

                  {/* X / Twitter */}
                  {team.social_x ? (
                    <BrandLinkRow
                      label="X / Twitter"
                      href={team.social_x}
                      icon={<IconX className="size-4" />}
                      displayText={extractHandle(team.social_x) ?? "X"}
                    />
                  ) : (
                    <InfoRow label="X / Twitter" value="—" />
                  )}

                  {/* YouTube */}
                  {team.social_youtube ? (
                    <BrandLinkRow
                      label="YouTube"
                      href={team.social_youtube}
                      icon={<IconYouTube className="size-4" />}
                      displayText="YouTube"
                    />
                  ) : (
                    <InfoRow label="YouTube" value="—" />
                  )}

                  {/* Facebook */}
                  {team.social_facebook ? (
                    <BrandLinkRow
                      label="Facebook"
                      href={team.social_facebook}
                      icon={<IconFacebook className="size-4" />}
                      displayText="Facebook"
                    />
                  ) : (
                    <InfoRow label="Facebook" value="—" />
                  )}
                </dl>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ═══════ HOME GROUND ═══════ */}
      {team.home_venue && (() => {
        const venueParts = [team.home_venue.city, team.home_venue.region].filter(Boolean).join(", ")
        const venueLocation = venueParts && team.home_venue.country
          ? `${venueParts} • ${team.home_venue.country}`
          : venueParts || team.home_venue.country || ""
        return (
          <Section className="py-4 md:py-6">
            <Container>
              <SectionHeading title="Home Ground" />
              <Link
                href={`/venues/${team.home_venue.slug}`}
                className={cn("mt-5 block overflow-hidden rounded-xl border border-border bg-surface transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px", focusRing)}
              >
                {team.home_venue.image_url && (
                  <div className="overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={team.home_venue.image_url}
                      alt={team.home_venue.name}
                      className="aspect-[21/9] w-full object-cover"
                    />
                  </div>
                )}
                <div className="px-4 py-3">
                  <p className="text-body font-semibold text-text-primary">{team.home_venue.name}</p>
                  {venueLocation && (
                    <div className="mt-1 flex items-center gap-1 text-body-sm text-text-muted">
                      <MapPin className="size-3.5" />
                      <span>{venueLocation}</span>
                    </div>
                  )}
                  {team.home_venue.capacity && (
                    <p className="mt-1 text-caption text-text-muted">
                      Capacity: {Number(team.home_venue.capacity).toLocaleString("en-IN")}
                    </p>
                  )}
                </div>
              </Link>
            </Container>
          </Section>
        )
      })()}

      {/* ═══════ ABOUT TEAM (SEO) ═══════ */}
      {team.description && (
        <Section className="py-6 md:py-10">
          <Container>
            <div className="mx-auto max-w-3xl">
              <h2 className="text-h3 font-bold tracking-tight text-text-primary">About {team.name}</h2>
              <div className="mt-4 space-y-4 text-body leading-relaxed text-text-secondary">
                <p>{team.description}</p>
              </div>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ ACHIEVEMENTS ═══════ */}
      {(achievements.length > 0 || runnersUp.length > 0) && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Achievements" />
            <div className="mt-5 space-y-3">
              {achievements.map((a, i) => (
                <div key={`champ-${i}`} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-500/10">
                    <Trophy className="size-5 text-amber-500" />
                  </div>
                  <p className="text-body font-semibold text-text-primary">
                    Champion {a.label}
                  </p>
                </div>
              ))}
              {runnersUp.map((r, i) => (
                <div key={`ru-${i}`} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-400/10">
                    <Shield className="size-5 text-slate-400" />
                  </div>
                  <p className="text-body font-semibold text-text-primary">
                    Runner-up {r.season.label}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ SEASON HISTORY ═══════ */}
      {seasonHistory.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Season History" />
            <div className="mt-5 overflow-hidden rounded-xl border border-border bg-surface">
              <div className="overflow-x-auto">
                <table className="w-full text-body-sm">
                  <thead>
                    <tr className="border-b border-border bg-background-secondary text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:text-table-header">
                      <th className="py-2.5 pl-4 text-left sm:py-3">Season</th>
                      <th className="px-2 py-2.5 text-left sm:px-3 sm:py-3">League</th>
                      <th className="px-2 py-2.5 text-center sm:px-3 sm:py-3"><Tooltip content="Position"><span tabIndex={0}>Pos</span></Tooltip></th>
                      <th className="px-2 py-2.5 text-center sm:px-3 sm:py-3"><Tooltip content="Matches Played"><span tabIndex={0}>P</span></Tooltip></th>
                      <th className="px-2 py-2.5 text-center sm:px-3 sm:py-3"><Tooltip content="Matches Won"><span tabIndex={0}>W</span></Tooltip></th>
                      <th className="px-2 py-2.5 text-center sm:px-3 sm:py-3"><Tooltip content="Matches Lost"><span tabIndex={0}>L</span></Tooltip></th>
                      <th className="px-2 py-2.5 text-center sm:px-3 sm:py-3"><Tooltip content="Points"><span tabIndex={0}>Pts</span></Tooltip></th>
                      <th className="px-2 py-2.5 pr-4 text-right sm:px-3 sm:py-3"><Tooltip content="Net Run Rate"><span tabIndex={0}>NRR</span></Tooltip></th>
                    </tr>
                  </thead>
                  <tbody>
                    {seasonHistory.map((row) => (
                      <tr key={row.season_id} className="border-b border-border-subtle transition-colors last:border-0 hover:bg-surface-hover">
                        <td className="py-2.5 pl-4 sm:py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-text-primary">{row.season_label}</span>
                            {row.is_champion && <Trophy className="size-3.5 text-amber-500" />}
                          </div>
                        </td>
                        <td className="px-2 py-2.5 sm:px-3 sm:py-3">
                          <Link href={`/leagues/${row.league_slug}`} className="text-brand hover:underline">{row.league_name}</Link>
                        </td>
                        <td className="px-2 py-2.5 text-center font-semibold tabular-nums text-text-primary sm:px-3 sm:py-3">
                          {row.position ? `${row.position}${getPositionSuffix(row.position)}` : "—"}
                        </td>
                        <td className="px-2 py-2.5 text-center tabular-nums text-text-secondary sm:px-3 sm:py-3">{row.played}</td>
                        <td className="px-2 py-2.5 text-center tabular-nums font-medium text-emerald-500 sm:px-3 sm:py-3">{row.won}</td>
                        <td className="px-2 py-2.5 text-center tabular-nums text-red-500 sm:px-3 sm:py-3">{row.lost}</td>
                        <td className="px-2 py-2.5 text-center tabular-nums font-bold text-text-primary sm:px-3 sm:py-3">{row.points}</td>
                        <td className={cn(
                          "px-2 py-2.5 pr-4 text-right tabular-nums font-medium sm:px-3 sm:py-3",
                          row.net_run_rate >= 0 ? "text-emerald-500" : "text-red-500"
                        )}>
                          {row.net_run_rate >= 0 ? "+" : ""}{Number(row.net_run_rate).toFixed(3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ RELATED LEAGUES ═══════ */}
      {leagues.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Leagues" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {leagues.map((league) => (
                <Link
                  key={league.id}
                  href={`/leagues/${league.slug}`}
                  className={cn(
                    "flex items-center gap-4 rounded-xl border border-border bg-surface p-4 transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px",
                    focusRing
                  )}
                >
                  {league.logo_url ? (
                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={league.logo_url} alt={league.name} className="size-full object-contain" />
                    </div>
                  ) : (
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary">
                      <Shield className="size-5 text-text-muted" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-semibold text-text-primary">{league.name}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-text-muted" />
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ OTHER TEAMS ═══════ */}
      {otherTeams.length > 0 && (
        <Section className="py-6 md:py-10">
          <Container>
            <SectionHeading title="Other Teams" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {otherTeams.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 transition-all duration-moderate ease-default hover:border-border-hover hover:bg-surface-hover hover:-translate-y-px"
                >
                  <Link href={`/teams/${t.slug}`} className={cn("flex flex-1 items-center gap-3 min-w-0", focusRing)}>
                    {t.logo_url ? (
                      <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={t.logo_url} alt={t.name} className="size-full object-contain" />
                      </div>
                    ) : (
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background-secondary">
                        <Shield className="size-4 text-text-muted" />
                      </div>
                    )}
                    <p className="min-w-0 flex-1 truncate text-body font-semibold text-text-primary">{t.name}</p>
                  </Link>
                  <Link
                    href={`/teams/${slug}/head-to-head/${t.slug}`}
                    className={cn(
                      "shrink-0 rounded-md border border-border px-2.5 py-1 text-caption font-semibold text-text-secondary transition-colors hover:bg-surface-hover hover:text-brand",
                      focusRing
                    )}
                  >
                    H2H
                  </Link>
                  <Link href={`/teams/${t.slug}`} className="shrink-0" aria-hidden="true" tabIndex={-1}>
                    <ArrowRight className="size-4 text-text-muted" />
                  </Link>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════ STRUCTURED DATA ═══════ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Teams", href: "/teams" },
            { name: team.name },
          ])),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SportsTeam",
            name: team.name,
            alternateName: team.short_name,
            url: `${SITE_URL}/teams/${team.slug}`,
            logo: team.logo_url ?? undefined,
            sport: "Cricket",
            foundingDate: team.founded_year ? String(team.founded_year) : undefined,
            location: team.city
              ? { "@type": "Place", name: team.city, address: { "@type": "PostalAddress", addressCountry: team.country ?? undefined } }
              : undefined,
            coach: team.head_coach ? { "@type": "Person", name: team.head_coach } : undefined,
          }),
        }}
      />
    </>
  )
}
