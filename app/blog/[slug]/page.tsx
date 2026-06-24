import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { useMDXComponents } from "@/mdx-components";

type Props = {
  params: Promise<{ slug: string }>;
};

function getAllSlugs() {
  const postsDir = path.join(process.cwd(), "content/posts");
  return fs.readdirSync(postsDir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(".mdx", ""));
}

function getPostMeta(slug: string) {
  const filePath = path.join(process.cwd(), "content/posts", `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data } = matter(raw);
  return data;
}

function getPostContent(slug: string) {
  const filePath = path.join(process.cwd(), "content/posts", `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const { content } = matter(raw);
  return content;
}

function extractTOC(slug: string) {
  const filePath = path.join(process.cwd(), "content/posts", `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8");
  const { content } = matter(raw);
  const lines = content.split("\n");
  const toc: { id: string; label: string }[] = [];
  for (const line of lines) {
    const match = line.match(/^##\s+(.+)/);
    if (match) {
      const label = match[1].trim();
      const id = label
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, "-");
      toc.push({ id, label });
    }
  }
  return toc;
}

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = getPostMeta(slug);
  if (!meta) return {};
  return {
    title: `${meta.title} | CRICCITY`,
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `https://criccity.in/blog/${slug}`,
      siteName: "CricCity",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      site: "@TheCricCity",
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const meta = getPostMeta(slug);
  if (!meta) notFound();

  const content = getPostContent(slug);
  if (!content) notFound();

  const toc = extractTOC(slug);
  const relatedPosts: { slug: string; title: string }[] = meta.related || [];
  const components = useMDXComponents({});

  return (
    <main className="min-h-screen flex flex-col bg-[#f5f3ee] overflow-x-hidden w-full">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative bg-black overflow-hidden w-full">
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center text-white/5 font-black select-none pointer-events-none"
          style={{ fontSize: "clamp(80px, 22vw, 200px)", letterSpacing: "-0.05em" }}
        >
          {meta.category || "CRICCITY"}
        </span>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 text-center w-full">
          <h1
            className="text-white font-black leading-tight mb-5"
            style={{ fontSize: "clamp(1.8rem, 6vw, 3rem)" }}
          >
            {meta.title}
          </h1>

          <div className="mb-8 px-4 text-center">
            <div className="flex items-center justify-center gap-2 flex-nowrap">
              <p className="text-gray-400 text-[11px] sm:text-sm whitespace-nowrap">
                <span className="text-white font-bold">Written By: </span>
                <span className="text-yellow-400 font-bold">{meta.author}</span>
              </p>
              <span className="text-gray-600">|</span>
              <p className="text-gray-400 text-[11px] sm:text-sm whitespace-nowrap">
                <span className="text-white font-bold">Published: </span>
                <span className="text-yellow-400 font-bold">{meta.date}</span>
              </p>
            </div>

            {meta.updatedDate && (
              <p className="text-gray-400 text-[11px] sm:text-sm whitespace-nowrap mt-2">
                <span className="text-white font-bold">Updated: </span>
                <span className="text-yellow-400 font-bold">{meta.updatedDate}</span>
              </p>
            )}
          </div>

          {/* Stats */}
          {meta.stats && (
            <div className="border-t border-white/10 pt-7 flex justify-center gap-5 sm:gap-10 flex-wrap">
              {meta.stats.map((s: { label: string; value: string }) => (
                <div key={s.label} className="text-center shrink-0">
                  <p className="text-yellow-400 font-black text-2xl leading-none mb-1">
                    {s.value}
                  </p>
                  <p className="text-gray-400 text-[9px] uppercase tracking-[0.16em] font-semibold">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── BODY ── */}
      <div className="flex-1 w-full overflow-x-hidden">
        <div className="flex items-start w-full max-w-[1400px] mx-auto">

          {/* Left Sidebar — Auto TOC */}
          {toc.length > 0 && (
            <aside
              className="hidden lg:block shrink-0 py-10 pl-6 pr-6 border-r border-gray-200"
              style={{ width: "15%" }}
            >
              <div className="sticky top-24">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">
                  Contents
                </p>
                <ul className="space-y-2.5">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="text-sm text-gray-500 hover:text-yellow-600 transition-colors leading-snug block"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}

          <article className="flex-1 min-w-0 w-full py-10 px-4 sm:px-6 lg:px-10 overflow-x-hidden">
            <div className="prose prose-lg sm:prose-xl max-w-none overflow-x-hidden
              prose-pre:overflow-x-auto prose-pre:max-w-full
              
              prose-img:max-w-full prose-img:h-auto
              prose-headings:font-black prose-headings:text-gray-900
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
              prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-3
              prose-p:text-gray-600 prose-p:leading-relaxed
              prose-a:text-yellow-600 prose-a:no-underline hover:prose-a:underline
              prose-strong:text-gray-900
              prose-li:text-gray-600
              prose-blockquote:border-l-4 prose-blockquote:border-yellow-400
              prose-blockquote:bg-yellow-50 prose-blockquote:py-1 prose-blockquote:px-4
              prose-blockquote:not-italic prose-blockquote:text-gray-600
              
              
              prose-hr:border-gray-200">
              <MDXRemote
                source={content}
                options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
                components={components}
              />
            </div>
          </article>

          {/* Right Sidebar — Related */}
          <aside
            className="hidden xl:block shrink-0 py-10 pl-6 pr-6 border-l border-gray-200"
            style={{ width: "15%" }}
          >
            <div className="sticky top-24">
              {relatedPosts.length > 0 && (
                <>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">
                    Related Reads
                  </p>
                  <ul className="space-y-3">
                    {relatedPosts.map((post) => (
                      <li key={post.slug}>
                        <a
                          href={`/blog/${post.slug}`}
                          className="block text-sm font-semibold text-gray-800 bg-white hover:bg-yellow-400 hover:text-black transition-colors px-4 py-3 rounded-lg leading-snug border border-gray-200 hover:border-yellow-400"
                        >
                          {post.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-8 bg-black rounded-xl px-4 py-5 text-center">
                <p className="text-yellow-400 text-xs font-bold uppercase tracking-widest mb-1">
                  Follow Us
                </p>
                <p className="text-white text-sm font-semibold mb-3">
                  @TheCricCity
                </p>
                <a
                  href="https://twitter.com/thecriccity"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-yellow-400 text-black text-xs font-bold px-4 py-2 rounded-full hover:bg-yellow-300 transition-colors"
                >
                  Follow on X →
                </a>
              </div>
            </div>
          </aside>

        </div>
      </div>

      <Footer />
    </main>
  );
}