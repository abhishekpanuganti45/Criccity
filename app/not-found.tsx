import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { cn, focusRing } from "@/lib/utils"

export default function NotFound() {
  return (
    <PageWrapper>
      <Navbar />
      <Section>
        <Container>
          <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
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
                href="/leagues"
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-surface px-6 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                  focusRing
                )}
              >
                Explore Leagues
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href="/teams" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Teams</Link>
              <Link href="/venues" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Venues</Link>
              <Link href="/blog" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Blog</Link>
              <Link href="/contact" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">Contact</Link>
            </div>
          </div>
        </Container>
      </Section>
      <Footer />
    </PageWrapper>
  )
}
