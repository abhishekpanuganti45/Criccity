"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Search, Menu, X, Sun, Moon, Trophy, Users, MapPin, Newspaper, BookOpen } from "lucide-react"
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

const SUB_NAV_LINKS = [
  { href: "/leagues", label: "Leagues", icon: Trophy },
  { href: "/teams", label: "Teams", icon: Users },
  { href: "/venues", label: "Venues", icon: MapPin },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/blog", label: "Blog", icon: BookOpen },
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
      <div className="sticky top-0 z-[var(--z-navbar)] w-full px-3 pt-3 sm:px-4 sm:pt-4 lg:px-6">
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

        {/* Sub-nav pills — mobile only */}
        <div className="mt-2 flex items-center gap-2 overflow-x-auto scrollbar-hide lg:hidden">
          {SUB_NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors duration-fast ease-default",
                isActive(href)
                  ? "border-brand bg-brand/10 text-brand"
                  : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary",
                focusRing
              )}
            >
              <Icon className="size-3" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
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
    </>
  )
}
