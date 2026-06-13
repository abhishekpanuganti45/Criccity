import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | CRICCITY",
  description: "Cricket articles, league guides, player profiles and fan insights from CricCity.",
};

const posts = [
  {
    slug: "tg20-league-guide",
    title: "TG20 League: The Complete Fan Guide",
    excerpt: "Everything you need to know about TG20 — teams, format, venues, and why this league is cricket's next big thing.",
    date: "2026-06-13",
    category: "TG20",
    readTime: "5 min read",
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-black flex flex-col">
      <Navbar />

      <section className="flex-1 mx-auto max-w-4xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          CRICCITY BLOG
        </h1>
        <p className="text-gray-400 mb-10 text-sm">
          Cricket guides, league breakdowns, and fan culture.
        </p>

        <div className="flex flex-col gap-6">
          {posts.map((post) => (
            <a
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block border border-gray-800 rounded-lg p-6 hover:border-gray-600 transition-colors bg-gray-950"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold text-yellow-400 uppercase tracking-wider">
                  {post.category}
                </span>
                <span className="text-xs text-gray-600">{post.readTime}</span>
              </div>
              <h2 className="text-white text-xl font-bold mb-2">{post.title}</h2>
              <p className="text-gray-400 text-sm leading-relaxed">{post.excerpt}</p>
              <p className="text-gray-600 text-xs mt-4">{post.date}</p>
            </a>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}