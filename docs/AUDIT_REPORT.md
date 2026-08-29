# CricCity Implementation Audit

Last run: 2026-08-17 (updated after league navigation perf + swipe rewrite). Compares the live codebase against `docs/CRICCITY_DESIGN_BIBLE.md`, `docs/DESIGN_SYSTEM.md`, and `docs/COMPONENT_GUIDELINES.md`.

## Pages / Routes

| Route | Tokens vs Hardcoded | Loading state | Error handling |
|---|---|---|---|
| `/` | tokens | ✅ | root `error.tsx` |
| `/leagues`, `/leagues/[slug]` + all `(sections)` sub-routes (fixtures, matches, points-table, teams, news, venues, records, most-runs, most-wickets, stats) | tokens | ✅ (own + shared) | inherited |
| `/teams`, `/teams/[slug]`, `/squad`, `/fixtures`, `/matches`, `/stats`, `/records` | tokens | ✅ | inherited |
| `/venues`, `/venues/[venue-slug]`, `/matches`, `/stats`, `/records` | tokens | ✅ | inherited |
| `/news`, `/news/[article-slug]` | tokens | ✅ | inherited |
| `/blog`, `/blog/[slug]` | tokens | ✅ | inherited |
| `/about` | ✅ tokens (0 hardcoded hits, was 32) | ❌ none | inherited |
| `/contact` | ✅ tokens (0 hardcoded hits, was 23) | ❌ none | inherited |
| `/privacy-policy` | ✅ tokens (0 hardcoded hits, was 30) | ❌ none | inherited |
| `/terms` | ✅ tokens (0 hardcoded hits, was 34) | ❌ none | inherited |
| `/api/search` | n/a | n/a | n/a |

**2026-08-15 refactor note:** `/about`, `/contact`, `/privacy-policy`, `/terms` migrated from hardcoded `gray-*`/`black`/`white` Tailwind classes to semantic tokens (`text-text-primary`, `text-text-secondary`, `text-text-muted`, `bg-background`, `border-border`/`border-border-strong`). All four pages now use `<PageWrapper>` instead of a hand-rolled `<main>` wrapper. H1s moved from `text-4xl` to the exact-match `text-display` composite token (36px). The pages' pre-existing yellow accent (headings' left border, callout boxes, links, hover states) was replaced with the site's actual brand blue (`border-brand`, `bg-brand-subtle`, `text-brand`, `hover:bg-brand hover:text-brand-text`) to match the rest of the site instead of preserving an off-brand color — a short-lived "Highlight" yellow token was added and then removed once this correction was made. Visual appearance otherwise unchanged (content, routing, metadata, responsive/dark-mode behavior) — verified in browser at desktop + mobile, light + dark. These four pages still lack `loading.tsx` (static content, low priority, unchanged from prior audit).

**Missing routes:**
- `/players`, `/players/[slug]` — no page at all, despite `players` + `player_*_stats` tables existing. Search's player results were pointed at `/teams` (fixed 2026-08-15) specifically to avoid linking to this nonexistent route — no longer a broken link, but the underlying page still doesn't exist.
- `/live` — referenced in nav spec, not implemented.
- Global `/matches`, `/rankings` — only league/team/venue-scoped equivalents exist.
- `app/sitemap.ts`, `app/robots.ts` — confirmed absent by design: `next-sitemap` (postbuild script) is the single source of truth, no duplicate implementation. See SEO section below for what was actually broken in its config.

## SEO — Sitemap & Robots

**2026-08-15 audit + fix.** Verified `next-sitemap.config.js` end-to-end by running a real production build and inspecting the generated `public/sitemap-0.xml` / `public/robots.txt`. Found two real defects, both fixed:

1. **Every dynamic content route was missing.** `/leagues/[slug]`, `/teams/[slug]`, and `/venues/[venue-slug]` are server-rendered (`ƒ`) routes, which next-sitemap's default crawler can't discover — it only picks up files it finds in the static `.next` output. The sitemap contained zero league, team, or venue pages: the actual core content of the site was invisible to search engines. Fixed by adding an `additionalPaths` function that queries Supabase directly (leagues filtered to `status = 'active'`, mirroring `getAllLeagues()`'s own filter) and injects `/leagues/{slug}`, `/teams/{slug}`, `/venues/{slug}` for every row. Confirmed via build: sitemap went from 20 URLs (0 content pages) to 42 (1 league + 10 teams + 6 venues + 25 static/blog).
2. **Non-page routes were being indexed.** `/apple-icon.png`, `/icon0.svg`, `/icon1.png`, and `/manifest.json` — App Router's icon/manifest file conventions produce servable routes, which next-sitemap's crawler mistook for real pages. Fixed with an `exclude` list. Also added `/api/*` to `exclude` and a `Disallow: /api/` policy to `robotsTxtOptions` (defensive — no API routes were leaking into the sitemap, but it's now explicit rather than incidental).

**Not included, deliberately:** deep season-scoped sub-pages (`/leagues/[slug]/fixtures/[season]`, `/matches/[season]/[match-slug]`, etc.) and `/news/[article-slug]` (a "coming soon" stub with no real content yet — listing it would mean submitting thin/placeholder pages to Google). These stay reachable via normal internal-link crawling; only the primary entity pages were added to keep the sitemap focused on canonical, high-value URLs.

**Verified no duplicates:** confirmed no `app/sitemap.ts` or `app/robots.ts` exist — `next-sitemap` via the `postbuild` npm script is the only implementation.

**Minor, left as a recommendation, not changed:** `public/robots.txt`, `public/sitemap.xml`, and `public/sitemap-0.xml` are committed to git and get modified on nearly every content commit (each new blog post touches them), even though they're fully regenerated by the `postbuild` hook on every production build. Worth gitignoring, but that's a deploy-workflow call outside this audit's scope — flagged for the user to decide rather than changed unilaterally.

## Cricket-Specific Components (doc §9)

| Component | Status | File |
|---|---|---|
| Match Card | Partial — completed variant only | `components/cricket/match-result-card/` |
| Live Match Card (expanded) | Not built | — |
| Score Card (full) | Built | `components/cricket/match-scorecard/` |
| Points Table | Built | `components/cricket/points-table-full/`, `points-table-preview/` |
| Orange Cap / Purple Cap | Partial — shared generic component, not two dedicated ones | `components/cricket/cap-ranking-table/`, `cap-leaderboard.tsx` |
| Player Card | Not built | — |
| Team Card | Built | `components/cricket/team-card/` |
| Venue Card | Built | `components/cricket/venue-card/` |
| Over Summary | Not built | — |
| Score Timeline | Not built | — |
| Partnership Card | Not built (table exists, no UI) | — |
| Player Comparison | Not built | — |
| Head to Head | Not built (copy only, no component) | — |
| Tournament Bracket | Not built | — |
| Season Winners Card | Not built | — |
| Series Schedule | Not built | — |
| Fantasy Widget | Not built | — |
| League Header | Built, over-built vs spec | `league-header/`, `league-compact-header/`, `league-pinned-header/`, `league-sticky-header.tsx`, `league-nav-tabs/`, `league-swipe-nav/`, `league-navigation/`. **2026-08-17:** swipe nav rewritten — see League Navigation section |
| Fixture Card | Built | `components/cricket/fixture-card/` |
| Records Display | Built via generic `ui/table` | consumed in records pages |
| Venue Statistics | Built | `components/cricket/venue-details-card/` |

Extra components not in doc spec: `league-hero`, `league-info-card`, `league-news-card`, `league-stats-grid`, `season-selector`, `team-players-table`, `team-profile-header`, `squad-filter`, `venue-profile-header`, `article-content`.

**Cleanup — resolved 2026-08-15:** `components/cricket/cap-leaderboard/` (folder with `cap-leaderboard.tsx` + `index.ts`) was confirmed dead code via `tsc --traceResolution` — both real call sites (`most-runs`, `most-wickets` season pages) import `@/components/cricket/cap-leaderboard`, which TypeScript/webpack resolves to the flat `cap-leaderboard.tsx` file *before* falling back to a directory index, so the nicer folder implementation was unreachable. Folder deleted; `tsc --noEmit`, `next build`, and lint all pass with no changes needed at the call sites.

## UI Primitives

Built: Card, Badge, Button, Divider, Skeleton, Spinner, Table, Tabs, Input, BackButton (`components/ui/*`).

**Phase 1 — added 2026-08-15:** StatCard, Breadcrumb, EmptyState, Tooltip, Dropdown, FilterChips, Pagination (`components/ui/*`), following the same forwardRef + `cn`/`focusRing` + `Record<Variant, string>` pattern as existing primitives, each with an `index.ts` barrel and exported from the root `components/ui/index.ts`. Two composite typography tokens referenced by `DESIGN_SYSTEM.md` but missing from `app/globals.css` (`--text-stat-number`, `--text-stat-label`) were added since StatCard needed them. `tsc --noEmit`, `next build`, and lint all pass.

| Component | Integrated into | Notes |
|---|---|---|
| StatCard | `teams/[slug]/stats` | Replaced a page-local duplicate that used hardcoded `text-emerald-500`/`text-red-500`/`text-amber-500` accents — now `text-success-text`/`text-danger-text`/`text-warning-text` |
| EmptyState | `teams/[slug]/stats` | Replaced a hand-rolled "no statistics" block |
| Breadcrumb, Tooltip, Dropdown, FilterChips, Pagination | Not yet integrated | Built and validated in isolation; page integration in progress |

**Still pending:** `leagues/[slug]/page.tsx` has its own page-local `StatCard` (line ~760) with the same hardcoded-accent pattern (`text-blue-500`, `text-emerald-500`, `text-amber-500`, etc. passed into `icon`) — not yet migrated to the shared component. `Breadcrumb` doesn't fit the league/team/venue detail routes as originally scoped: those use a bespoke pinned mobile-header layout (back button + tabs, no `<Navbar/>`) rather than the standard `Navbar`+`Container` layout, so forcing a breadcrumb bar in would conflict with that existing design. Better-fit candidates identified instead: `/blog/[slug]` and `/news/[article-slug]`, both of which do use the standard layout and have real hierarchy (Home → Blog/News → Title).

Not built as dedicated components: Avatar, Ranking Card, spec-style Search Bar (current search is a full modal, not inline dropdown), Toast, generic Modal/Dialog, Sidebar, Bottom Navigation (mobile), Advertisement Slot.

## Core UX Features — status since last session

| Feature | Status |
|---|---|
| 404 page | ✅ `app/not-found.tsx` — tokens, cricket-themed copy |
| Route error boundary | ✅ `app/error.tsx` — tokens, reset button. Fixed 2026-08-15: `text-status-error` wasn't a real token (no `--color-status-error` exists), so the "500" was rendering with no color at all — now `text-danger` |
| Global error boundary | ✅ fixed 2026-08-15 — see refactor note below |
| Global loading states | ✅ 11 `loading.tsx` files across all data-backed routes; missing on `about`/`contact`/`privacy-policy`/`terms` (static pages, low priority) |
| Global search | ✅ fixed 2026-08-15 — see refactor note below |
| Navbar (nav links + mobile drawer + search + theme toggle) | ✅ |
| Footer (primary/secondary link split) | ✅ |
| Privacy Policy contact email | ✅ fixed to `teamcriccity@gmail.com` |

**2026-08-15 fix — Global error boundary (`app/global-error.tsx`):** replaced all hardcoded colors (`text-red-500`, `bg-blue-600`, `text-gray-500`/`400`, `border-gray-200`/`700`, and `dark:` variants that could never fire since `ThemeProvider` never mounts on this page) with design tokens (`text-danger`, `bg-brand`/`text-brand-text`, `text-text-secondary`/`text-text-muted`, `border-border`/`bg-surface`). Added a scoped `@media (prefers-color-scheme: dark)` block mirroring `globals.css`'s `.dark` values, since this page can never receive the JS-driven `.dark` class — without it, dark-mode users would always see a forced-light fallback. Copy changed from generic "Something went wrong" to cricket-themed "Rain Stopped Play", matching the 404 page's "Bowled Out!" voice. Tested by forcing the root layout to throw: verified computed colors resolve correctly in both light and dark, confirmed `reset()` doesn't crash the page, and confirmed the app recovers to the real homepage once the fault is removed.

**2026-08-15 fix — Global search (`app/api/search/route.ts`):** match result hrefs interpolated `season.label` (e.g. `IPL 2026`) into the URL unencoded — worked today only because browsers auto-percent-encode spaces, but a label containing `/` or `#` would have silently produced a wrong or nonexistent route. All dynamic path segments (league/team/venue slugs, season label) now go through `encodeURIComponent()`, and rows missing a slug are skipped rather than emitting a malformed href. Player results still link to `/teams` (no `/players/[slug]` route exists — confirmed with the user this stays as-is for now rather than building a full player page). Verified live: swept ~130 query combinations against the running API, collected all 18 unique result URLs produced (teams, venues, leagues, matches), and fetched every one — all returned 200, zero broken.

## Design Tokens

`app/globals.css` closely mirrors `DESIGN_SYSTEM.md` (colors, cricket-specific status colors, radius, shadow scales verified). No extra/off-brand token groups — the four static pages now reuse the existing `brand`/`brand-subtle`/`brand-text` tokens instead of introducing a separate accent color. Fully applied on: `about`, `contact`, `privacy-policy`, `terms`, and now `global-error.tsx` (fixed 2026-08-15, with a `prefers-color-scheme` fallback since it's the one page that can never receive the JS-driven `.dark` class).

`--text-stat-number` and `--text-stat-label` were documented in `DESIGN_SYSTEM.md` but missing from `globals.css`'s `@theme` block — added 2026-08-15 for the new StatCard. `--text-score`, `--text-score-lg`, and `--text-hero-number` are still documented-but-missing (not needed by anything built so far).

## League Navigation — Performance & Swipe (2026-08-17)

### Query-layer caching

All 21 exported functions in `lib/supabase/league-queries.ts` wrapped with `unstable_cache` (60s revalidation). Warm-hit latency dropped from 400–600ms to ~170–200ms across all league sub-routes (fixtures, matches, points-table, most-runs, most-wickets, stats, venues, news, teams, overview). Dead query removed from `points-table/[season]/page.tsx` (`getSeasonMatches(completed, 1000)` was fetched but unused).

**Turbopack cache staleness:** Turbopack/SWC intermittently reads a stale cached version of `league-queries.ts`, producing parse errors (`Expected ',', got 'export'` at the old function-declaration lines). `tsc --noEmit` always passes clean. Fix: stop dev server, `rm -rf .next node_modules/.cache`, restart. This has recurred across sessions.

### Swipe navigation rewrite

`components/cricket/league-swipe-nav/league-swipe-nav.tsx` rewritten from window-level `touchstart`/`touchend` to container-level Pointer Events via native `addEventListener` in a `useEffect` + `ref`. React synthetic events (`onPointerDown` etc.) don't fire in Next.js 16's RSC streaming architecture — the `$~` PPR/postpone Suspense boundary leaves streamed DOM dehydrated, so React's event delegation never connects, even though `useEffect` runs and `containerRef` resolves correctly.

Implementation: `pointerdown`/`pointerup`/`pointercancel` listeners on the container `<div ref={containerRef}>`, with `touch-action: pan-y` (Tailwind `touch-pan-y`). Guards: touch/pen only (`pointerType`), 24px edge ignore (Android back gesture), `isInsideHorizontalScroller()` bypass, 60px threshold, horizontal > vertical × 1.5. Slide-in animations defined in `globals.css` with `prefers-reduced-motion` handling.

**Status:** compiles clean, component mounts, ref connects, listeners attach. Awaiting verification on a real Android Chrome device.

## Top Gaps, Ranked

1. Player pages (`/players`, `/players/[slug]`) — data model ready, zero UI. No longer a broken link (search now falls back to `/teams`), but still a real content gap.
2. Live-match experience — no live match card variant, over summary, or score timeline; only completed matches are covered.
3. Phase 1 primitives are built but only partially integrated — Breadcrumb, Tooltip, Dropdown, FilterChips, and Pagination have no live usage yet; `leagues/[slug]/page.tsx`'s local `StatCard` duplicate (with hardcoded icon-accent colors) still needs migrating to the shared one.
4. Remaining UI primitives with no implementation at all: Avatar, Ranking Card, generic Modal, Toast, Bottom Navigation, Sidebar.
5. `about`/`contact`/`privacy-policy`/`terms` still lack `loading.tsx` (low priority — static content, no data fetching).

~~Housekeeping: stray duplicate `cap-leaderboard.tsx` file.~~ — **resolved 2026-08-15**, see UI Primitives section above.
~~Global error boundary hardcoded colors; global search unencoded/dead-end links.~~ — **resolved 2026-08-15**, see Core UX Features section above.
~~Sitemap missing all league/team/venue pages; indexing icon/manifest non-pages.~~ — **resolved 2026-08-15**, see SEO section above.
