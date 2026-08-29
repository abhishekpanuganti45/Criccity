# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server (localhost:3000)
npm run build    # production build (also runs postbuild: next-sitemap generates sitemap.xml/robots.txt)
npm run start    # serve production build
npm run lint     # eslint (eslint-config-next core-web-vitals + typescript)
```

No test suite is configured in this repo.

## Architecture

Next.js 16 App Router site (React 19, TypeScript strict, Tailwind CSS v4). It is a **content/blog site**, not a data-driven cricket app yet — despite the extensive design system in `docs/`, only Home, Blog (list + detail), About, Contact, Privacy Policy, and Terms pages currently exist under `app/`.

### Content pipeline (file-based, no CMS/DB)

Blog posts are MDX files in `content/posts/*.mdx` with YAML frontmatter (`title`, `description`, `coverImage`, `excerpt`, `date`, `category`, `author`, optional `updatedDate`, `stats[]`, `related[]`). There is no shared `lib/` helper — **`app/page.tsx`, `app/blog/page.tsx`, and `app/blog/[slug]/page.tsx` each independently reimplement** `fs.readdirSync`/`gray-matter` parsing (`getLatestPosts`, `getAllPosts`, `getPostMeta`/`getPostContent`). When adding new post-reading logic, check whether it belongs in a shared module rather than duplicating the pattern a fourth time.

- `app/blog/[slug]/page.tsx` also hand-rolls a table of contents by regex-matching `^##\s+` lines in the raw MDX (`extractTOC`) and renders content via `next-mdx-remote/rsc`'s `<MDXRemote>` with `remark-gfm`.
- Global MDX element styling (h1–h3, p, lists, blockquote, table) lives in `mdx-components.tsx` via `useMDXComponents`, consumed per-page (not wired through `next.config.ts`'s `@next/mdx`, which is configured separately for `.md`/`.mdx` as page extensions).
- `date` in frontmatter is a free-text string (e.g. `"June 13, 2026"`) parsed with `new Date()` for sort order — keep new posts' dates in a format JS `Date` can parse correctly.

### Layout & pages

- `app/layout.tsx` is the only root layout; it loads Geist/Geist Mono (unused `_` prefix — not actually applied to body) and Luckiest Guy (used for the navbar wordmark via `--font-luckiest` CSS var). Vercel Analytics and Google Analytics (`gaId` hardcoded) are gated behind `NODE_ENV === 'production'`.
- Every page composes `<Navbar />` + page content + `<Footer />` manually inside `app/*/page.tsx` — there's no nested layout per section.
- `components/navbar.tsx` is a client component with just the logo/wordmark (no nav links or mobile menu currently implemented). `components/footer.tsx` is a server component with social links.
- Styling is ad hoc Tailwind utility classes per page (mostly black/white/`#f5f3ee`/yellow accent) — this does **not** yet reflect the tokens defined in `docs/DESIGN_SYSTEM.md` (brand blue `#2563EB`, Inter typeface, etc.). Don't assume the design system docs describe the current implementation; they describe the target.

### Design system docs (`docs/`)

`docs/` contains the canonical, compact spec for CricCity's intended visual system — treat as source of truth for any new UI work, not as documentation of existing code:

| File | Scope |
|---|---|
| `README.md` | Index and usage guide |
| `CRICCITY_DESIGN_BIBLE.md` | Principles, layout, typography, spacing, color, shadows, motion, responsive, a11y, performance, SEO, URL architecture |
| `CRICCITY_BRAND_GUIDELINES.md` | Brand identity, color rules, logo, tone of voice, anti-patterns |
| `DESIGN_SYSTEM.md` | CSS custom property token definitions (colors, type, spacing, radius, shadow, motion, z-index, component sizing) |
| `COMPONENT_GUIDELINES.md` | Per-component anatomy/spec, including ~18 cricket-specific components not yet built (Match Card, Scorecard, Points Table, Orange/Purple Cap, etc.) |

These docs were deliberately written table-first and compact — preserve that format (no prose) and never alter a value (color hex, spacing, type scale, etc.) without being asked; only structure/wording is up for editing.

## Conventions

- Path alias `@/*` maps to repo root (`tsconfig.json`).
- `app/` uses the `pageExtensions: ['ts','tsx','md','mdx']` MDX setup from `next.config.ts` — `.md`/`.mdx` files placed directly under `app/` can become routes.
- SEO: per-post `generateMetadata` sets OpenGraph/Twitter cards; sitemap/robots are auto-generated post-build via `next-sitemap.config.js` (siteUrl `https://www.criccity.in`).
