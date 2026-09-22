"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Search, Menu, X, Sun, Moon } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { useFocusTrap } from "@/lib/use-focus-trap"
import { SearchModal } from "@/components/search-modal"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/leagues", label: "Leagues" },
  { href: "/teams", label: "Teams" },
  { href: "/venues", label: "Venues" },
  // { href: "/rankings", label: "Rankings" }, // MVP: hidden until post-launch
  { href: "/news", label: "News" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

export default function Navbar() {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const mobileMenuRef = React.useRef<HTMLDivElement>(null)
  useFocusTrap(mobileMenuRef, mobileOpen)

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 64)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  React.useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileOpen])

  const [prevPathname, setPrevPathname] = React.useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setMobileOpen(false)
    setSearchOpen(false)
  }

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  function isActive(href: string) {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  const isDark = resolvedTheme === "dark"

  return (
    <>
      <div className="sticky top-0 z-[var(--z-navbar)] w-full px-2 pt-2 sm:px-4 sm:pt-4 lg:px-6">
        <header
          className={cn(
            "mx-auto max-w-[1440px] rounded-2xl border border-border bg-surface/95 backdrop-blur-md transition-shadow duration-moderate ease-default",
            scrolled && "shadow-md"
          )}
        >
          <nav
            className="flex h-14 items-center gap-3 px-4 lg:h-[60px] lg:gap-4 lg:px-5"
            aria-label="Main"
          >
            {/* Mobile hamburger — left side on mobile */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={cn(
                "flex size-9 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary lg:hidden",
                focusRing
              )}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              <Menu className="size-5" />
            </button>

            {/* Logo */}
            <Link
              href="/"
              className={cn("flex shrink-0 items-center gap-0", focusRing)}
            >
              <Image
                src="/icon1.png"
                alt=""
                width={34}
                height={34}
                className="relative top-[-3px] mr-[-6px]"
              />
              <span className="text-h4 font-semibold tracking-wider text-text-primary font-[family-name:var(--font-luckiest)] lg:text-h3">
                CRICCITY
              </span>
            </Link>

            {/* Desktop nav links */}
            <ul className="hidden items-center gap-1 lg:flex" role="list">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      "flex h-9 items-center rounded-lg px-3 text-nav font-medium transition-colors duration-fast ease-default",
                      "hover:bg-surface-hover hover:text-text-primary",
                      isActive(href)
                        ? "bg-brand/10 text-brand"
                        : "text-text-secondary",
                      focusRing
                    )}
                    aria-current={isActive(href) ? "page" : undefined}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Desktop search button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={cn(
                "hidden h-9 items-center gap-2 rounded-full border border-border bg-background-secondary px-4 text-body-sm text-text-muted transition-colors duration-fast ease-default hover:border-border-strong hover:text-text-primary lg:flex",
                focusRing
              )}
              aria-label="Global search"
            >
              <Search className="size-4 shrink-0" />
              <span>Search</span>
            </button>

            {/* Mobile search icon — right side on mobile */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={cn(
                "flex size-9 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary lg:hidden",
                focusRing
              )}
              aria-label="Global search"
            >
              <Search className="size-5" />
            </button>

            {/* Theme toggle — MVP: hidden until post-launch */}
            {false && mounted && (
              <button
                type="button"
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary",
                  focusRing
                )}
              >
                {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
              </button>
            )}
          </nav>
        </header>

      </div>

      {/* Mobile menu overlay */}
      <div
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          "fixed inset-0 z-[var(--z-modal)] flex items-start justify-center transition-opacity duration-moderate ease-default lg:hidden",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />

        <div
          ref={mobileMenuRef}
          className={cn(
            "relative mx-4 mt-16 w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl transition-all duration-moderate ease-default",
            mobileOpen ? "translate-y-0 scale-100 opacity-100" : "-translate-y-4 scale-95 opacity-0"
          )}
        >
          <div className="flex items-center justify-between px-5 pb-1 pt-4">
            <span className="text-h4 font-bold text-text-primary">Menu</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex size-9 items-center justify-center rounded-full bg-surface-hover text-text-secondary transition-colors hover:text-text-primary",
                focusRing
              )}
              aria-label="Close menu"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav className="px-3 pb-4 pt-2" aria-label="Mobile">
            <ul className="flex flex-col gap-0.5" role="list">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex h-11 items-center rounded-xl px-3 text-body font-medium transition-all duration-fast ease-default",
                      isActive(href)
                        ? "bg-brand/10 text-brand"
                        : "text-text-secondary hover:bg-surface-hover hover:text-text-primary active:scale-[0.98]",
                      focusRing
                    )}
                    aria-current={isActive(href) ? "page" : undefined}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Fixed bottom tab bar — mobile only, BigBasket-style */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-[var(--z-navbar)] flex items-center justify-around border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="Quick navigation"
      >
        {[
          { href: "/", label: "Home", icon: (active: boolean) => (
            <svg viewBox="0 0 24 24" className="size-[22px]" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? "0" : "2"} strokeLinecap="round" strokeLinejoin="round">
              {active ? (
                <path d="M12 2.1L1 12h3v9a1 1 0 001 1h5v-6h4v6h5a1 1 0 001-1v-9h3L12 2.1z" />
              ) : (
                <>
                  <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </>
              )}
            </svg>
          )},
          { href: "/leagues", label: "Leagues", icon: (active: boolean) => (
            <svg viewBox="0 0 24 24" className="size-[22px]" fill={active ? "currentColor" : "none"} stroke={active ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {active ? (
                <path d="M12 2C9.2 2 7 4.7 7 8c0 .4 0 .7.1 1H4a2 2 0 00-2 2c0 1.7 1.3 3 3 3h.6C6.8 16.4 9.1 18 12 18s5.2-1.6 6.4-4H19c1.7 0 3-1.3 3-3a2 2 0 00-2-2h-3.1c.1-.3.1-.6.1-1 0-3.3-2.2-6-5-6zM9 20h6M10 22h4" />
              ) : (
                <>
                  <path d="M6 9H4.5a2.5 2.5 0 010-5C7 4 6 9 6 9z" />
                  <path d="M18 9h1.5a2.5 2.5 0 000-5C17 4 18 9 18 9z" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20 17 22" />
                  <path d="M18 2H6v7a6 6 0 1012 0V2z" />
                </>
              )}
            </svg>
          )},
          { href: "/teams", label: "Teams", icon: (active: boolean) => (
            <svg viewBox="0 0 24 24" className="size-[22px]" fill={active ? "currentColor" : "none"} stroke={active ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {active ? (
                <>
                  <circle cx="9" cy="7" r="4" />
                  <path d="M2 21v-2a5 5 0 015-5h4a5 5 0 015 5v2H2z" />
                  <circle cx="18" cy="8" r="3" />
                  <path d="M22 21v-1.5a4 4 0 00-3-3.9" />
                </>
              ) : (
                <>
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 00-3-3.87" />
                  <path d="M16 3.13a4 4 0 010 7.75" />
                </>
              )}
            </svg>
          )},
          { href: "/venues", label: "Venues", icon: (active: boolean) => (
            <svg viewBox="0 0 24 24" className="size-[22px]" fill={active ? "currentColor" : "none"} stroke={active ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {active ? (
                <>
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                  <circle cx="12" cy="9" r="2.5" fill="white" />
                </>
              ) : (
                <>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </>
              )}
            </svg>
          )},
          { href: "/news", label: "News", icon: (active: boolean) => (
            <svg viewBox="0 0 24 24" className="size-[22px]" fill={active ? "currentColor" : "none"} stroke={active ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {active ? (
                <>
                  <path d="M19 3H7a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2z" />
                  <rect x="9" y="7" width="8" height="4" rx="1" fill="white" />
                  <path d="M9 14h8" stroke="white" strokeWidth="1.5" />
                  <path d="M9 17h5" stroke="white" strokeWidth="1.5" />
                  <path d="M5 8v11a2 2 0 01-2-2V10a2 2 0 012-2z" />
                </>
              ) : (
                <>
                  <path d="M19 3H7a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2z" />
                  <path d="M5 8v11a2 2 0 01-2-2V10a2 2 0 012-2z" />
                  <rect x="9" y="7" width="8" height="4" rx="1" />
                  <path d="M9 14h8" />
                  <path d="M9 17h5" />
                </>
              )}
            </svg>
          )},
        ].map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] font-semibold transition-colors duration-200",
                active ? "text-brand" : "text-text-muted hover:text-text-primary",
                focusRing,
              )}
              aria-current={active ? "page" : undefined}
            >
              {item.icon(active)}
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom padding spacer for fixed bottom nav */}
      <div className="h-16 lg:hidden" />
    </>
  )
}
