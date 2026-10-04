import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import type { Metadata } from "next";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { SITE_URL, SITE_NAME, SOCIAL_URLS, TWITTER_HANDLE, DEFAULT_OG_IMAGE } from "@/lib/constants";
import { breadcrumbJsonLd } from "@/lib/seo";
export const revalidate = 1728000

export const metadata: Metadata = {
  title: "About Us | CricCity",
  description:
    "Learn about CricCity — a cricket information platform covering leagues, teams, players, venues, statistics, and editorial content.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About CricCity",
    description: "Learn about CricCity — a cricket information platform covering leagues, teams, players, venues, and statistics.",
    url: `${SITE_URL}/about`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "About CricCity",
    description: "Learn about CricCity — a cricket information platform covering leagues, teams, players, venues, and statistics.",
    site: TWITTER_HANDLE,
  },
};

export default function AboutPage() {
  return (
    <PageWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "About" },
        ])) }}
      />
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 pt-4 pb-12 sm:px-6 md:pt-12 lg:px-8">
        <h1 className="text-h2 font-bold text-text-primary mb-2 text-center">About CricCity</h1>
        <p className="text-text-muted text-sm mb-12 text-center">
          We couldn&apos;t play it. So we built around it — CricCity.
        </p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            What Is CricCity?
          </h2>
          <p className="text-text-secondary leading-relaxed mb-4">
            CricCity is a cricket information platform that brings together league coverage,
            team profiles, player data, venue details, match results, scorecards, statistics,
            and editorial content. We aim to present cricket data in a clear, useful, and
            accessible way for fans who want to go deeper than just the score.
          </p>
          <p className="text-text-secondary leading-relaxed">
            CricCity is <strong className="text-text-primary">not</strong> a live score service,
            a betting platform, or an official representative of any cricket board, league,
            or franchise. We are an independent cricket information website.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            What We Cover
          </h2>
          <ul className="text-text-secondary leading-relaxed space-y-2 list-disc list-inside">
            <li>Cricket leagues and tournaments — fixtures, results, points tables, and season history</li>
            <li>Team profiles — squads, match records, and team statistics</li>
            <li>Venue information — stadium details, match history, and venue-specific records</li>
            <li>Head-to-head records between teams</li>
            <li>Match scorecards and detailed statistics</li>
            <li>Most runs and most wickets leaderboards per season</li>
            <li>Original editorial and blog content about cricket</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-text-primary mb-5 border-l-4 border-brand pl-3">
            Our Approach
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border border-border rounded-lg p-5 hover:border-brand transition-colors">
              <h3 className="text-text-primary font-semibold mb-1 text-sm">Accuracy</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                We source cricket data carefully and work to keep it accurate. Where information
                cannot be verified, we leave it out rather than guess.
              </p>
            </div>
            <div className="border border-border rounded-lg p-5 hover:border-brand transition-colors">
              <h3 className="text-text-primary font-semibold mb-1 text-sm">Transparency</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                We are upfront about what CricCity is and what it is not. Our content is
                clearly presented and our data practices are documented in our Privacy Policy.
              </p>
            </div>
            <div className="border border-border rounded-lg p-5 hover:border-brand transition-colors">
              <h3 className="text-text-primary font-semibold mb-1 text-sm">Useful Information</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                Statistics, head-to-head records, venue data, and league history — presented
                in ways that are easy to find and understand.
              </p>
            </div>
            <div className="border border-border rounded-lg p-5 hover:border-brand transition-colors">
              <h3 className="text-text-primary font-semibold mb-1 text-sm">Continual Improvement</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                CricCity is actively being developed. We regularly add new leagues, improve
                existing features, and expand our coverage.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <div className="border border-brand bg-brand-subtle rounded-lg p-6">
            <h2 className="text-brand font-semibold mb-3 text-lg">Our Goal</h2>
            <p className="text-text-secondary leading-relaxed">
              To provide cricket fans with a well-organised, reliable source of cricket
              information — covering leagues, teams, players, venues, and statistics — and
              to keep improving it over time.
            </p>
          </div>
        </section>

        <section className="mb-4">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            Connect With Us
          </h2>
          <p className="text-text-secondary leading-relaxed mb-5">
            CricCity is actively growing. Follow us for cricket content, or get in touch if
            you have feedback, corrections, or suggestions.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href={SOCIAL_URLS.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-brand text-brand text-sm rounded-lg hover:bg-brand hover:text-brand-text transition-colors font-semibold"
            >
              {`Follow ${TWITTER_HANDLE}`}
            </a>
            <Link
              href="/contact"
              className="px-4 py-2 border border-border-strong text-text-secondary text-sm rounded-lg hover:border-text-secondary hover:text-text-primary transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/blog"
              className="px-4 py-2 border border-border-strong text-text-secondary text-sm rounded-lg hover:border-text-secondary hover:text-text-primary transition-colors"
            >
              Read the Blog
            </Link>
          </div>
        </section>
      </article>

      <Footer />
    </PageWrapper>
  );
}
