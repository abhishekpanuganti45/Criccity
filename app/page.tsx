import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import Link from "next/link"
import Image from "next/image"
import fs from "fs"
import path from "path"
import matter from "gray-matter"

const features = [
  {
    title: "Cricketers Birthday",
    desc: "Never miss a legend's special day. Get daily birthday highlights of cricketers from around the world.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
        <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" />
        <path d="M2 21h20" />
        <path d="M7 8v2M12 8v2M17 8v2" />
        <path d="M7 4h.01M12 3h.01M17 4h.01" />
      </svg>
    ),
  },
  {
    title: "Head to Head",
    desc: "Compare any two teams or players instantly with detailed historical stats and matchup records.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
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
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10M9.5 9.5h3.5a1.5 1.5 0 0 1 0 3H10a1.5 1.5 0 0 0 0 3h4" />
      </svg>
    ),
  },
  {
    title: "Fan Community",
    desc: "Join thousands of cricket fanatics. Share takes, debate matches, and celebrate the game together.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: "Polling",
    desc: "Vote on burning cricket questions and see what the community really thinks in real time.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M3 3v18h18" />
        <rect x="7" y="11" width="3" height="6" />
        <rect x="12" y="7" width="3" height="10" />
        <rect x="17" y="13" width="3" height="4" />
      </svg>
    ),
  },
]

function getLatestPosts(count = 3) {
  try {
    const postsDir = path.join(process.cwd(), "content/posts")
    const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".mdx"))

    const posts = files.map((file) => {
      const slug = file.replace(".mdx", "")
      const filePath = path.join(postsDir, file)
      const raw = fs.readFileSync(filePath, "utf-8")
      const { data } = matter(raw)
      return {
        slug,
        title: data.title,
        date: data.date,
        category: data.category,
        coverImage: data.coverImage,
        excerpt: data.excerpt,
      }
    })

    return posts
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, count)
  } catch {
    return []
  }
}

export default function HomePage() {
  const latestPosts = getLatestPosts(3)

  return (
    <main className="min-h-screen flex flex-col bg-white text-black font-sans">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center md:py-28">
        <span className="inline-block rounded-full border border-black/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-black/60">
          Your home for cricket
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
          Everything cricket, all in one city.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-black/60">
          From cricketer birthdays to head-to-head battles, toss insights, fan debates and live polls. CricCity brings the game closer to you.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a href="#features" className="rounded-full bg-black px-8 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-80">
            Explore Features
          </a>
          <a href="#community" className="rounded-full border border-black/20 px-8 py-3 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white">
            Join the Community
          </a>
        </div>
      </section>

      {/* Latest Blogs */}
      {latestPosts.length > 0 && (
        <section className="border-t border-black/10 bg-[#f5f3ee] py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-black/40">
                  From the blog
                </span>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                  Explore Blogs
                </h2>
              </div>
              <Link
                href="/blog"
                className="hidden sm:inline-block rounded-full border border-black/20 px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white"
              >
                View all →
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((post) => (
                <Link href={`/blog/${post.slug}`} key={post.slug}>
                  <div className="bg-white rounded-2xl border border-black/10 hover:border-black hover:shadow-md transition-all cursor-pointer h-full flex flex-col">
                    {post.coverImage && (
                      <div className="relative w-full h-40 rounded-t-2xl overflow-hidden">
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 flex flex-col flex-1">
                      <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
                        {post.category}
                      </span>
                      <h3 className="mt-2 text-base font-bold leading-snug flex-1 text-gray-900">
                        {post.title}
                      </h3>
                      <p className="mt-1 text-xs text-black/40 pt-3">{post.date}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-8 text-center sm:hidden">
              <Link
                href="/blog"
                className="inline-block rounded-full border border-black/20 px-6 py-2.5 text-sm font-semibold text-black"
              >
                View all blogs →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section id="features" className="border-t border-black/10 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
              Built for the true cricket fan
            </h2>
            <p className="mt-4 text-pretty text-base leading-relaxed text-black/60">
              Five powerful features that keep you connected to the game you love.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group flex flex-col rounded-2xl border border-black/10 p-7 transition-colors hover:border-black hover:bg-black hover:text-white"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black text-white transition-colors group-hover:bg-white group-hover:text-black">
                  {f.icon}
                </div>
                <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/60 group-hover:text-white/70">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Community CTA */}
      <section id="community" className="border-t border-black/10 py-20 md:py-24">
        <div className="mx-auto max-w-4xl px-6">
          <div className="rounded-3xl bg-black px-8 py-14 text-center text-white md:px-16 md:py-20">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
              Ready to enter CricCity?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-white/70">
              Join the fastest-growing cricket community. Track birthdays, debate matchups, and make your vote count.
            </p>
            <a
              href="#"
              className="mt-8 inline-block rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-80"
            >
              Get Started Free
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}