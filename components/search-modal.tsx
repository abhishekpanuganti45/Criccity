"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Search, X, Trophy, Users, MapPin, User, Swords, Loader2 } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import { cn, focusRing } from "@/lib/utils"
import { useFocusTrap } from "@/lib/use-focus-trap"

interface SearchResult {
  type: "league" | "team" | "venue" | "player" | "match"
  id: string
  title: string
  subtitle: string | null
  href: string
  imageUrl: string | null
}

const TYPE_META: Record<SearchResult["type"], { label: string; icon: typeof Trophy }> = {
  league: { label: "Leagues", icon: Trophy },
  team: { label: "Teams", icon: Users },
  venue: { label: "Venues", icon: MapPin },
  player: { label: "Players", icon: User },
  match: { label: "Matches", icon: Swords },
}

const RECENT_KEY = "criccity-recent-searches"

function getRecent(): string[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]").slice(0, 5)
  } catch {
    return []
  }
}

function saveRecent(q: string) {
  try {
    const prev = getRecent().filter((s) => s !== q)
    localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 5)))
  } catch { /* noop */ }
}

function clearRecent() {
  try { localStorage.removeItem(RECENT_KEY) } catch { /* noop */ }
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const dialogRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  useFocusTrap(dialogRef, open)
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<SearchResult[]>([])
  const [loading, setLoading] = React.useState(false)
  const [searched, setSearched] = React.useState(false)
  const [recent, setRecent] = React.useState<string[]>([])
  const [activeIndex, setActiveIndex] = React.useState(-1)
  const abortRef = React.useRef<AbortController | null>(null)

  const [prevOpen, setPrevOpen] = React.useState(false)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setRecent(getRecent())
    } else {
      setQuery("")
      setResults([])
      setSearched(false)
      setActiveIndex(-1)
    }
  }

  React.useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { onClose(); return }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (open && query.trim().length < 2 && (results.length > 0 || searched || activeIndex !== -1)) {
    setResults([])
    setSearched(false)
    setActiveIndex(-1)
  }

  React.useEffect(() => {
    if (!open) return
    const q = query.trim()
    if (q.length < 2) return

    const timeout = setTimeout(() => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setLoading(true)
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => r.json())
        .then((data) => {
          setResults(data.results ?? [])
          setSearched(true)
          setLoading(false)
          setActiveIndex(-1)
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            setLoading(false)
            setSearched(true)
          }
        })
    }, 300)

    return () => clearTimeout(timeout)
  }, [query, open])

  const grouped = React.useMemo(() => {
    const map = new Map<SearchResult["type"], SearchResult[]>()
    for (const r of results) {
      const arr = map.get(r.type) ?? []
      arr.push(r)
      map.set(r.type, arr)
    }
    return map
  }, [results])

  const flatResults = React.useMemo(() => results, [results])

  function navigate(href: string, q: string) {
    if (q.trim()) saveRecent(q.trim())
    onClose()
    router.push(href)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, flatResults.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === "Enter" && activeIndex >= 0 && flatResults[activeIndex]) {
      e.preventDefault()
      navigate(flatResults[activeIndex].href, query)
    }
  }

  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 z-[var(--z-overlay)] bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-x-0 top-0 z-[var(--z-modal)] flex justify-center px-4 pt-[10vh] sm:pt-[15vh]">
        <div
          ref={dialogRef}
          className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
        >
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Search className="size-5 shrink-0 text-text-muted" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search leagues, teams, venues, players..."
              aria-label="Global search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-body text-text-primary placeholder:text-text-muted outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            {loading && <Loader2 className="size-4 shrink-0 animate-spin text-text-muted" />}
            {query && !loading && (
              <button
                onClick={() => setQuery("")}
                className="flex size-6 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
            <kbd className="hidden rounded-md border border-border bg-background-secondary px-1.5 py-0.5 text-[11px] font-medium text-text-muted sm:inline-block">
              ESC
            </kbd>
          </div>

          <div className="max-h-[60vh] overflow-y-auto">
            {!searched && !loading && query.length < 2 && (
              <div className="px-4 py-3">
                {recent.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">Recent</p>
                      <button
                        onClick={() => { clearRecent(); setRecent([]) }}
                        className="text-caption text-text-muted transition-colors hover:text-text-primary"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="mt-2 space-y-1">
                      {recent.map((s) => (
                        <button
                          key={s}
                          onClick={() => setQuery(s)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-body-sm text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary",
                            focusRing
                          )}
                        >
                          <Search className="size-3.5 shrink-0 text-text-muted" />
                          {s}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="py-6 text-center text-body-sm text-text-muted">
                    Type at least 2 characters to search
                  </p>
                )}
              </div>
            )}

            {searched && results.length === 0 && !loading && (
              <EmptyState
                bordered={false}
                className="py-10"
                icon={<Search />}
                title="No results found"
                description="Try a different search term."
              />
            )}

            {results.length > 0 && (
              <div className="py-2">
                {(["league", "team", "venue", "player", "match"] as const).map((type) => {
                  const items = grouped.get(type)
                  if (!items?.length) return null
                  const meta = TYPE_META[type]
                  const Icon = meta.icon

                  return (
                    <div key={type}>
                      <div className="flex items-center gap-2 px-4 py-2">
                        <Icon className="size-3.5 text-text-muted" />
                        <p className="text-caption font-semibold uppercase tracking-wider text-text-muted">
                          {meta.label}
                        </p>
                      </div>
                      {items.map((r) => {
                        const idx = flatResults.indexOf(r)
                        return (
                          <button
                            key={r.id}
                            onClick={() => navigate(r.href, query)}
                            className={cn(
                              "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                              idx === activeIndex
                                ? "bg-brand/10 text-text-primary"
                                : "hover:bg-surface-hover"
                            )}
                          >
                            {r.imageUrl ? (
                              <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background-secondary">
                                <Image
                          src={r.imageUrl}
                          alt={`${r.title} logo`}
                          width={32}
                          height={32}
                          className="size-full object-contain p-0.5"
                          unoptimized={r.imageUrl.endsWith(".svg")}
                        />
                              </div>
                            ) : (
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background-secondary">
                                <Icon className="size-4 text-text-muted" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-body-sm font-medium text-text-primary truncate">{r.title}</p>
                              {r.subtitle && (
                                <p className="text-caption text-text-muted truncate">{r.subtitle}</p>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {results.length > 0 && (
            <div className="border-t border-border px-4 py-2 text-center">
              <p className="text-caption text-text-muted">
                <kbd className="rounded border border-border bg-background-secondary px-1 py-0.5 text-[10px]">↑↓</kbd>
                {" "}to navigate{" "}
                <kbd className="rounded border border-border bg-background-secondary px-1 py-0.5 text-[10px]">↵</kbd>
                {" "}to select
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
