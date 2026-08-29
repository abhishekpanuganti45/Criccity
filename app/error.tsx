"use client"

import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { cn, focusRing } from "@/lib/utils"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <PageWrapper>
      <Navbar />
      <Section>
        <Container>
          <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <p className="text-[8rem] font-bold leading-none tracking-tighter text-danger sm:text-[10rem]">
              500
            </p>
            <h1 className="mt-2 text-h2 font-bold text-text-primary sm:text-h1">
              Something went wrong
            </h1>
            <p className="mt-3 max-w-md text-body-lg text-text-secondary">
              An unexpected error occurred. Our team has been notified and we&apos;re working on a fix.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <button
                onClick={() => reset()}
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-button font-medium text-white transition-colors duration-fast ease-default hover:bg-brand-hover",
                  focusRing
                )}
              >
                Try Again
              </button>
              <Link
                href="/"
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-surface px-6 text-button font-medium text-text-primary transition-colors duration-fast ease-default hover:bg-surface-hover",
                  focusRing
                )}
              >
                Back to Home
              </Link>
            </div>

            {error.digest && (
              <p className="mt-8 text-caption text-text-muted">
                Error ID: {error.digest}
              </p>
            )}
          </div>
        </Container>
      </Section>
      <Footer />
    </PageWrapper>
  )
}
