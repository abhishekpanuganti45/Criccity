import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | CricCity",
  description:
    "Learn about CricCity — the fan-first cricket platform built for stats, stories, and cricket culture. Not a scoreboard. A home for cricket fans.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://criccity.in/about",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-black mb-2">About CricCity</h1>
        <p className="text-gray-500 text-sm mb-4">
          Built by a cricket fan. For cricket fans.
        </p>
        <p className="text-gray-700 leading-relaxed mb-12">
          CricCity is where cricket culture lives. We&apos;re not a scoreboard. We&apos;re not
          another stats dump. CricCity is a fan-first platform built for people who
          actually live and breathe the game — the ones who debate toss decisions at
          midnight, track player birthdays, and feel every run like it&apos;s personal.
        </p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            What Is CricCity?
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            CricCity is a cricket fan culture and data platform covering everything from
            Head-to-Head stats and toss trends to league guides, player profiles, and fan
            community features. We take cricket data and make it feel human — because behind
            every number is a story, a rivalry, and a fan who cares.
          </p>
          <p className="text-gray-700 leading-relaxed">
            We launched in 2026 with a simple belief: Indian cricket deserves a platform
            that goes beyond scores. One that celebrates the culture, the identity, and the
            passion that makes cricket in this country unlike anything else in the world.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-black mb-5 border-l-4 border-yellow-400 pl-3">
            What Makes Us Different
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border border-gray-200 rounded-lg p-5 hover:border-yellow-400 transition-colors">
              <p className="text-yellow-500 text-lg mb-2">🏟️</p>
              <h3 className="text-black font-semibold mb-1 text-sm">Fan Identity First</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                We build for fans, not just followers. Loyalty badges, fan predictions,
                and community features that make you feel like part of something bigger.
              </p>
            </div>
            <div className="border border-gray-200 rounded-lg p-5 hover:border-yellow-400 transition-colors">
              <p className="text-yellow-500 text-lg mb-2">📊</p>
              <h3 className="text-black font-semibold mb-1 text-sm">Stats That Tell Stories</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Head-to-Head records, toss statistics, venue encyclopedias — data presented
                in ways that actually mean something to a cricket fan.
              </p>
            </div>
            <div className="border border-gray-200 rounded-lg p-5 hover:border-yellow-400 transition-colors">
              <p className="text-yellow-500 text-lg mb-2">🗓️</p>
              <h3 className="text-black font-semibold mb-1 text-sm">On This Day</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Player birthdays, historic match anniversaries, and moments from cricket
                history that remind you why you fell in love with the game.
              </p>
            </div>
            <div className="border border-gray-200 rounded-lg p-5 hover:border-yellow-400 transition-colors">
              <p className="text-yellow-500 text-lg mb-2">🤖</p>
              <h3 className="text-black font-semibold mb-1 text-sm">Fan vs AI Predictions</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Think you know cricket better than AI? Prove it. Our prediction feature
                lets fans go head-to-head with AI match forecasts.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            Our Story
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            CricCity started as an idea born from frustration. Every cricket platform out
            there either overwhelmed you with live scores or gave you raw stats with zero
            context. Nothing felt like it was made for fans who actually wanted to go
            deeper — who wanted the story behind the numbers.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            So we built it ourselves. Starting from scratch in 2026, CricCity is a solo
            founder project driven by a genuine love for cricket. No big corporate backing.
            No algorithm-chasing. Just a cricket fan who wanted to build the platform they
            always wished existed.
          </p>
          <p className="text-gray-700 leading-relaxed">
            We&apos;ve been cricket fans since 2015 — through the highs, the heartbreaks, the
            iconic moments, and the unforgettable rivalries. CricCity is built with all of
            that in mind.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            What We Cover
          </h2>
          <ul className="text-gray-700 leading-relaxed space-y-2 list-disc list-inside">
            <li>Indian domestic cricket — IPL, TG20, state leagues and beyond</li>
            <li>International cricket — Tests, ODIs, T20Is across all nations</li>
            <li>Player profiles, career stats, and milestone tracking</li>
            <li>League guides and fan-friendly breakdowns of tournaments</li>
            <li>Head-to-Head records between teams and players</li>
            <li>Toss statistics and venue-specific data</li>
            <li>Cricket culture — fan takes, birthday posts, and match day content</li>
          </ul>
        </section>

        <section className="mb-10">
          <div className="border border-yellow-400 bg-yellow-50 rounded-lg p-6">
            <h2 className="text-yellow-600 font-semibold mb-3 text-lg">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed text-lg italic">
              &quot;To make cricket data feel human — and give every fan a platform that
              celebrates the culture, identity, and passion of the game they love.&quot;
            </p>
          </div>
        </section>

        <section className="mb-4">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            Join the Community
          </h2>
          <p className="text-gray-700 leading-relaxed mb-5">
            CricCity is just getting started. Follow us across platforms for daily cricket
            content, stat cards, hot takes, and match-day energy. And if you have feedback,
            ideas, or just want to talk cricket — we genuinely want to hear from you.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="https://twitter.com/thecriccity"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-yellow-400 text-yellow-600 text-sm rounded-lg hover:bg-yellow-400 hover:text-black transition-colors font-semibold"
            >
              Follow @TheCricCity
            </a>
            <Link
              href="/contact"
              className="px-4 py-2 border border-gray-300 text-gray-600 text-sm rounded-lg hover:border-gray-500 hover:text-black transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/blog"
              className="px-4 py-2 border border-gray-300 text-gray-600 text-sm rounded-lg hover:border-gray-500 hover:text-black transition-colors"
            >
              Read the Blog
            </Link>
          </div>
        </section>
      </article>

      <Footer />
    </main>
  );
}