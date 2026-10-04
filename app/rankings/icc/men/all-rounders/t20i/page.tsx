import type { Metadata } from "next"
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants"
import { RankingsNav } from "@/components/cricket/rankings-nav"
import { PlayerRankingsTable } from "@/components/cricket/player-rankings-table"
import { fetchPlayerRankings } from "@/lib/rankings/queries"
import { breadcrumbJsonLd } from "@/lib/seo"
export const revalidate = 1728000

export const metadata: Metadata = {
  title: "ICC Men's T20I All-Rounder Rankings | CricCity",
  description: "Latest ICC Men's T20I All-Rounder Rankings — top all-rounders in T20I cricket ranked by points on CricCity.",
  alternates: { canonical: `${SITE_URL}/rankings/icc/men/all-rounders/t20i` },
  openGraph: {
    title: "ICC Men's T20I All-Rounder Rankings — CricCity",
    description: "Latest ICC Men's T20I All-Rounder Rankings on CricCity.",
    url: `${SITE_URL}/rankings/icc/men/all-rounders/t20i`,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: `${SITE_URL}/opengraph-image.png`, width: 1200, height: 630, alt: 'CricCity' }],
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "ICC Men's T20I All-Rounder Rankings — CricCity",
    description: "Latest ICC Men's T20I All-Rounder Rankings on CricCity.",
    images: [`${SITE_URL}/opengraph-image.png`],
    site: TWITTER_HANDLE,
  },
}

export default async function T20iAllRounderRankingsPage() {
  const rankings = await fetchPlayerRankings("all-rounders", "t20i")

  return (
    <div>

      <h1 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">ICC Men&apos;s T20I All-Rounder Rankings</h1>
      <p className="mt-1 text-body-sm text-text-muted">
        Top all-rounders in T20I cricket
      </p>

      <div className="mt-4 mb-5">
        <RankingsNav activeCategory="all-rounders" activeFormat="t20i" />
      </div>

      <PlayerRankingsTable rankings={rankings} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Rankings", href: "/rankings/icc/men/teams/test" },
            { name: "ICC Men's", href: "/rankings/icc/men/all-rounders/t20i" },
            { name: "T20I All-Rounder Rankings" },
          ])),
        }}
      />
    </div>
  )
}
