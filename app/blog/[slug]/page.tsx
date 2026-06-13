import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import fs from "fs";
import path from "path";

type Props = {
  params: Promise<{ slug: string }>;
};

const postsMeta: Record<string, { title: string; excerpt: string; date: string; category: string; readTime: string }> = {
  "tg20-league-guide": {
    title: "TG20 League: The Complete Fan Guide",
    excerpt: "Everything you need to know about TG20 — teams, format, venues, and why this league is cricket's next big thing.",
    date: "2026-06-13",
    category: "TG20",
    readTime: "5 min read",
  },
};

export async function generateStaticParams() {
  return Object.keys(postsMeta).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = postsMeta[slug];
  if (!meta) return {};
  return {
    title: `${meta.title} | CRICCITY`,
    description: meta.excerpt,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const meta = postsMeta[slug];
  if (!meta) notFound();

  let PostContent;
  try {
    PostContent = (await import(`@/content/posts/${slug}.mdx`)).default;
  } catch {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black flex flex-col">
      <Navbar />
      <article className="flex-1 mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs font-semibold text-yellow-400 uppercase tracking-wider">
            {meta.category}
          </span>
          <span className="text-xs text-gray-600">{meta.readTime}</span>
          <span className="text-xs text-gray-600">{meta.date}</span>
        </div>
        <p className="text-gray-400 text-lg border-l-4 border-yellow-400 pl-4 mb-10">
          {meta.excerpt}
        </p>
        <div className="prose prose-invert max-w-none">
          <PostContent />
        </div>
      </article>
      <Footer />
    </main>
  );
}