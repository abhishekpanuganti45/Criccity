import type { Metadata } from "next"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { RankingsNav } from "@/components/cricket/rankings-nav"
import { TeamRankingsTable } from "@/components/cricket/team-rankings-table"
import { fetchTeamRankings } from "@/lib/rankings/queries"
import { breadcrumbJsonLd } from "@/lib/seo"
export const revalidate = 1728000

export const metadata: Metadata = {
  title: "ICC Men's T20I Team Rankings | CricCity",
  description: "Latest ICC Men's T20I Team Rankings — see which teams top the T20I cricket standings with matches, rating, and points on CricCity.",
  alternates: { canonical: `${SITE_URL}/rankings/icc/men/teams/t20i` },
  openGraph: {
    title: "ICC Men's T20I Team Rankings — CricCity",
    description: "Latest ICC Men's T20I Team Rankings on CricCity.",
    url: `${SITE_URL}/rankings/icc/men/teams/t20i`,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: `${SITE_URL}/opengraph-image.png`, width: 1200, height: 630, alt: 'CricCity' }],
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "ICC Men's T20I Team Rankings — CricCity",
    description: "Latest ICC Men's T20I Team Rankings on CricCity.",
    images: [`${SITE_URL}/opengraph-image.png`],
    site: TWITTER_HANDLE,
  },
}

export default async function T20iTeamRankingsPage() {
  const rankings = await fetchTeamRankings("t20i")

  return (
    <div>

      <h1 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">ICC Men&apos;s T20I Team Rankings</h1>
      <p className="mt-1 text-body-sm text-text-muted">
        T20I cricket team standings
      </p>

      <div className="mt-4 mb-5">
        <RankingsNav activeCategory="teams" activeFormat="t20i" />
      </div>

      <TeamRankingsTable rankings={rankings} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Rankings", href: "/rankings/icc/men/teams/test" },
            { name: "ICC Men's", href: "/rankings/icc/men/teams/t20i" },
            { name: "T20I Team Rankings" },
          ])),
        }}
      />
    </div>
  )
}
