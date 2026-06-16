import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";

const posts = [
  {
    slug: "tg20-league-guide",
    title: "TG20 League 2026 — Full Schedule, Teams & Venue Info",
    date: "June 13, 2026",
    category: "TG20",
    readTime: "5 min read",
    excerpt: "Everything you need to know about Telangana's first-ever franchise T20 league — teams, auction, schedule, venue and more.",
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#f5f3ee]">
      <Navbar />

      <section className="bg-black py-12 text-center">
        <h1 className="text-white font-black text-4xl mb-2">CricCity Blog</h1>
        <p className="text-gray-400 text-sm">Cricket culture, stats & stories</p>
      </section>

      <div className="max-w-3xl mx-auto px-6 py-12 flex-1 w-full">
        {posts.map((post) => (
          <Link href={`/blog/${post.slug}`} key={post.slug}>
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 hover:border-yellow-400 hover:shadow-md transition-all cursor-pointer">
              <span className="text-yellow-600 text-xs font-bold uppercase tracking-widest">
                {post.category}
              </span>
              <h2 className="text-gray-900 font-black text-xl mt-2 mb-2 leading-snug">
                {post.title}
              </h2>
              <p className="text-gray-500 text-sm mb-4">{post.excerpt}</p>
              <div className="flex gap-3 text-xs text-gray-400">
                <span>{post.date}</span>
                <span>·</span>
                <span>{post.readTime}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <Footer />
    </main>
  );
}