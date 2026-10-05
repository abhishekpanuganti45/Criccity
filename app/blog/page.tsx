import type { Metadata } from "next";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import Image from "next/image";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/layout/page-hero";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { BookOpen } from "lucide-react";
import { breadcrumbJsonLd } from "@/lib/seo";
import { formatArticleDate } from "@/lib/article-date";
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants";
import { getAllPosts } from "@/lib/posts";
export const revalidate = 259200

export const metadata: Metadata = {
  title: "Cricket Blogs & Articles | CricCity",
  description: "Read cricket blogs, match analyses, player stories, and fan culture articles on CricCity.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Cricket Blogs & Articles — CricCity",
    description: "Read cricket blogs, match analyses, player stories, and fan culture articles on CricCity.",
    url: `${SITE_URL}/blog`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cricket Blogs & Articles — CricCity",
    description: "Read cricket blogs, match analyses, player stories, and fan culture articles on CricCity.",
    site: TWITTER_HANDLE,
  },
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <PageWrapper>
      <Navbar />
      <PageHero
        title="Cricket Blogs & Articles"
        subtitle="Match analysis, player stories, guides and fan culture — long-reads for the cricket obsessed."
        icon={BookOpen}
        orbA="bg-violet-500/40"
        orbB="bg-fuchsia-500/25"
      />

      <Section className="flex-1 pt-10 pb-12 md:pt-12">
        <Container className="max-w-5xl">
          {posts.length === 0 ? (
            <EmptyState
              icon={<BookOpen />}
              title="No articles available"
              description="Blog posts will appear here once they're published."
            />
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link href={`/blog/${post.slug}`} key={post.slug} className="group h-full">
                <Card
                  variant="interactive"
                  className="rounded-xl p-0 overflow-hidden h-full flex flex-col hover:border-brand"
                >
                  {post.coverImage && (
                    <div className="relative w-full h-44 overflow-hidden">
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-moderate ease-default group-hover:scale-[1.02]"
                        {...(post.coverImage.endsWith(".svg") && { unoptimized: true })}
                      />
                    </div>
                  )}

                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-brand text-xs font-bold uppercase tracking-widest">
                      {post.category}
                    </span>
                    <h2 className="text-text-primary font-bold text-lg mt-2 mb-2 leading-snug flex-1">
                      {post.title}
                    </h2>
                    <div className="flex gap-3 text-xs text-text-muted mt-auto">
                      <span>{formatArticleDate(post.date).display}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          )}
        </Container>
      </Section>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "Blog" },
          ])),
        }}
      />
    </PageWrapper>
  );
}
