"use client"

import Link from "next/link"
import { cn, focusRing } from "@/lib/utils"

/**
 * Replaces the entire root layout when the root layout itself throws, so
 * ThemeProvider (and its `.dark` class on <html>) never mounts here — only
 * `:root`'s light-mode token values are guaranteed. Every color below reads
 * from a design token rather than a raw Tailwind color, so the page stays
 * on-brand instead of falling back to arbitrary grays/reds/blues.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <head>
        {/* ThemeProvider never mounts on this page (it replaces the root
            layout that renders it), so the `.dark` class is never applied.
            This mirrors globals.css's `.dark` token values behind a plain
            `prefers-color-scheme` query so dark-mode users still get a
            correctly themed page instead of a forced-light fallback. */}
        <style>{`
          @media (prefers-color-scheme: dark) {
            :root {
              --color-background: #000000;
              --color-surface: #0A0A0A;
              --color-surface-hover: #161616;
              --color-text-primary: #FFFFFF;
              --color-text-secondary: #B3B3B3;
              --color-text-muted: #808080;
              --color-border: #1F1F1F;
              --color-danger: #F87171;
              --color-brand-hover: #3B82F6;
            }
          }
        `}</style>
      </head>
      <body className="bg-background font-sans text-text-primary antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <p className="text-[8rem] font-bold leading-none tracking-tighter text-danger sm:text-[10rem]">
            500
          </p>
          <h1 className="mt-2 text-3xl font-bold text-text-primary sm:text-4xl">
            Rain Stopped Play
          </h1>
          <p className="mt-3 max-w-md text-lg text-text-secondary">
            An unexpected error interrupted the game. Our team has been notified and we&apos;re working to get things back on the field.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => reset()}
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-sm font-medium text-brand-text transition-colors hover:bg-brand-hover",
                focusRing
              )}
            >
              Try Again
            </button>
            <Link
              href="/"
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-surface px-6 text-sm font-medium text-text-primary transition-colors hover:bg-surface-hover",
                focusRing
              )}
            >
              Back to Home
            </Link>
          </div>

          {error.digest && (
            <p className="mt-8 text-xs text-text-muted">
              Error ID: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  )
}
