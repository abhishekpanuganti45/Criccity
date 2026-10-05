import Link from "next/link"
import { Container } from "@/components/layout/container"
import { Divider } from "@/components/ui/divider"
import { cn, focusRing } from "@/lib/utils"
import { SOCIAL_URLS } from "@/lib/constants"

function IconInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
    </svg>
  )
}

function IconX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function IconFacebook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
    </svg>
  )
}

function IconReddit({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
    </svg>
  )
}

function IconYouTube({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

const socialLinks = [
  { href: SOCIAL_URLS.instagram, label: "Follow us on Instagram", icon: IconInstagram },
  { href: SOCIAL_URLS.twitter, label: "Follow us on X", icon: IconX },
  { href: SOCIAL_URLS.facebook, label: "Follow us on Facebook", icon: IconFacebook },
  { href: SOCIAL_URLS.reddit, label: "Follow us on Reddit", icon: IconReddit },
  { href: SOCIAL_URLS.youtube, label: "Follow us on YouTube", icon: IconYouTube },
]

const primaryLinks = [
  { href: "/leagues", label: "Leagues" },
  { href: "/teams", label: "Teams" },
  { href: "/venues", label: "Venues" },
  // { href: "/rankings", label: "Rankings" }, // MVP: hidden until post-launch
  { href: "/blog", label: "Blogs" },
] as const

const secondaryLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
] as const

import { CookiePrefsButton } from "@/components/cookie-prefs-button"

export default function Footer() {
  return (
    <footer className="relative border-t border-border bg-background-secondary" role="contentinfo">
      <div className="absolute inset-x-0 top-0 h-[3px] rule-grad" aria-hidden="true" />
      <Container>
        <div className="py-10 md:py-14">
          {/* Mobile: centered stack / Desktop: row layout */}
          <div className="flex flex-col items-center text-center md:flex-row md:items-start md:text-left md:justify-between md:gap-12">
            {/* Brand */}
            <div className="max-w-xs">
              <Link
                href="/"
                className={cn(
                  "inline-block text-h3 font-semibold tracking-wider text-text-primary font-[family-name:var(--font-luckiest)]",
                  focusRing
                )}
              >
                CRICCITY
              </Link>
              <p className="mt-2 text-body text-text-secondary">
                We couldn&apos;t play it. So we built around it.
              </p>

              {/* Social icons */}
              <p className="mt-4 text-caption font-semibold uppercase tracking-wider text-text-muted">
                Connect with us
              </p>
              <div className="mt-4 flex items-center justify-center gap-6 md:justify-start">
                {socialLinks.map(({ href, label, icon: Icon }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={cn(
                      "flex items-center justify-center text-text-muted transition-all duration-fast ease-default hover:scale-110 hover:text-text-primary",
                      focusRing
                    )}
                  >
                    <Icon className="size-7 sm:size-8" />
                  </a>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="mt-8 md:mt-1">
              {/* Primary nav */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-start md:gap-x-6">
                {primaryLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "text-body-sm text-text-secondary transition-colors duration-fast ease-default hover:text-text-primary",
                      focusRing
                    )}
                  >
                    {label}
                  </Link>
                ))}
              </div>

              <div className="my-5 h-px bg-border" />

              {/* Secondary / legal */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-start md:gap-x-6">
                {secondaryLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "text-body-sm text-text-secondary transition-colors duration-fast ease-default hover:text-text-primary",
                      focusRing
                    )}
                  >
                    {label}
                  </Link>
                ))}
                <CookiePrefsButton />
              </div>
            </div>
          </div>
        </div>

        <Divider />

        {/* Copyright */}
        <div className="flex flex-col items-center gap-1 py-5 text-center md:flex-row md:justify-between">
          <p className="text-caption text-text-muted">
            &copy; {new Date().getFullYear()} CricCity. All rights reserved.
          </p>
          <p className="text-caption text-text-muted">
            Built with ❤️ for cricket fans
          </p>
        </div>
      </Container>
    </footer>
  )
}
