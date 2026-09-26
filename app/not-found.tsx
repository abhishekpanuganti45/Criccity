import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { cn, focusRing } from "@/lib/utils"
import { getLatestPosts } from "@/lib/posts"

export default function NotFound() {
  const latestPosts = getLatestPosts(3)

  return (
    <PageWrapper>
      <Navbar />
      <Section>
        <Container>
          <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
            <p className="text-[8rem] font-bold leading-none tracking-tighter text-brand sm:text-[10rem]">
              404
            </p>
            <h1 className="mt-2 text-h2 font-bold text-text-primary sm:text-h1">
              Bowled Out!
            </h1>
            <p className="mt-3 max-w-md text-body-lg text-text-secondary">
              Looks like this page played a leave and missed. The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <Link
                href="/"
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-button font-medium text-white transition-colors duration-fast ease-default hover:bg-brand-hover",
                  focusRing
                )}
              >
                Back to Home
              </Link>
              <Link
                href="/blog"
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-surface px-6 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                  focusRing
                )}
              >
                Read the Blog
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href="/teams" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Teams</Link>
              <Link href="/venues" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Venues</Link>
              <Link href="/blog" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Blog</Link>
              <Link href="/about" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">About</Link>
              <Link href="/contact" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Contact</Link>
            </div>
          </div>

          {latestPosts.length > 0 && (
            <div className="mx-auto mt-12 max-w-2xl">
              <h2 className="text-center text-h4 font-semibold text-text-primary">Popular on CricCity</h2>
              <ul className="mt-4 divide-y divide-border rounded-lg border border-border">
                {latestPosts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-surface-hover"
                    >
                      <span className="text-body font-medium text-text-primary">{post.title}</span>
                      <span className="shrink-0 text-caption text-text-muted">{post.category}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>
      <Footer />
    </PageWrapper>
  )
}
