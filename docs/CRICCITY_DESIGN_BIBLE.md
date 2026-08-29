# CricCity Design Bible

Architectural specification for building CricCity. Data-first sports platform — design exists to make cricket data findable, readable, and trustworthy. Design never competes with content.

> Color application rules and brand identity → [CRICCITY_BRAND_GUIDELINES.md](./CRICCITY_BRAND_GUIDELINES.md)
> Token definitions (CSS custom properties) → [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)

## 1. Design Principles

Ordered by priority. When two conflict, the higher one wins.

| # | Principle | Key Rules |
|---|---|---|
| 1 | **Clarity over decoration** | No decorative borders/gradients/icons. Typography alone creates hierarchy. |
| 2 | **Consistency over creativity** | One component per pattern. Spacing always from scale. Colors always mean the same thing. |
| 3 | **Whitespace over clutter** | Min 24px between unrelated groups. Min 48px between sections. Never fill whitespace decoratively. |
| 4 | **Hierarchy over complexity** | One primary heading per page. Score is largest element on match cards. Nav hierarchy = info hierarchy. |
| 5 | **Performance over animations** | 300ms max animation budget per interaction. CSS only, no JS animation libs. Disable non-essential on `prefers-reduced-motion`. |
| 6 | **Accessibility over trends** | WCAG AA minimum. 4.5:1 contrast. 44×44px touch targets. All images have alt text. All forms have labels. |
| 7 | **Scalability over shortcuts** | Pagination, not infinite scroll alone. Search is primary nav. URLs support deep linking. Components handle varying content. |
| 8 | **Reusable over custom** | Check existing components first. 3+ variants = prop-driven API. Page-specific styling is a code smell. |
| 9 | **Data-first design** | Numbers right-aligned in tables. Decimals aligned. Units always visible. Locale formatting. Tables primary, not carousels. |
| 10 | **Content-first layouts** | Content determines layout. Data volume drives grid. Never pad to fill containers. Mobile order = priority order. |

## 2. Layout Architecture

### Page Structure

```
Navbar (sticky, 56px mobile / 64px desktop)
Page Header (breadcrumb + title)
Subnavigation / Tabs (if applicable)
Main Content (max-width, centered)
Footer
Bottom Navigation (mobile only, fixed, 56px)
```

### Content Containment

| Breakpoint | Max Width | Horizontal Padding |
|---|---|---|
| < 640px | 100% | 16px |
| 640–1023px | 100% | 24px |
| 1024–1279px | 1024px | 32px |
| 1280–1535px | 1280px | 40px |
| ≥ 1536px | 1440px | 40px |

Max 1440px — beyond this, line lengths exceed comfortable reading and tables are too wide to track.

### Grid System

| Context | Mobile | Tablet | Desktop | Gap |
|---|---|---|---|---|
| Match cards | 1 col | 2 col | 3 col | 12/16/20px |
| News cards | 1 col | 2 col | 3 col | 16/20/24px |
| Stats grid | 2 col | 2 col | 4 col | 12/16px |
| Sidebar layout | — | — | Main (flex-1) + 320px | 32px |

### Section Spacing

| Between | Value |
|---|---|
| Page header → first section | 32px |
| Major sections | 48px mobile, 64px desktop |
| Section title → content | 16px mobile, 20px desktop |
| Related groups | 24px |
| List items | 0px (border separation) |

## 3. Typography

**Font:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` — only typeface in the system. Enable `font-variant-numeric: tabular-nums` globally for all numbers.

### Type Scale

| Token | Size | Weight | Line Height | Letter Spacing | Usage |
|---|---|---|---|---|---|
| `display` | 36px | 800 | 1.1 | -0.025em | Hero scores |
| `h1` | 28px | 700 | 1.2 | -0.02em | Page titles |
| `h2` | 22px | 700 | 1.25 | -0.015em | Section headings |
| `h3` | 18px | 600 | 1.3 | -0.01em | Card titles |
| `h4` | 16px | 600 | 1.35 | -0.005em | Group labels |
| `h5` | 14px | 600 | 1.4 | 0 | Minor headings |
| `body-lg` | 16px | 400 | 1.6 | 0 | Article body |
| `body` | 14px | 400 | 1.5 | 0 | Default body |
| `body-sm` | 13px | 400 | 1.5 | 0 | Compact content |
| `caption` | 12px | 400 | 1.4 | 0.01em | Metadata, timestamps |
| `label` | 12px | 500 | 1.3 | 0.02em | Form labels |
| `button` | 14px | 500 | 1 | 0.01em | Buttons |
| `overline` | 11px | 600 | 1.2 | 0.08em | Category labels (uppercase) |
| `nav` | 14px | 500 | 1 | 0 | Navigation |
| `table-header` | 12px | 600 | 1.3 | 0.03em | Table headers (uppercase) |
| `table-cell` | 13px | 400 | 1.4 | 0 | Table cells |
| `score` | 28px | 700 | 1.1 | -0.02em | Scores on cards |
| `score-lg` | 36px | 800 | 1.1 | -0.025em | Scores on detail pages |
| `stat-number` | 24px | 700 | 1.1 | -0.02em | Stat values |
| `stat-label` | 12px | 400 | 1.3 | 0.02em | Stat labels |
| `hero-number` | 48px | 800 | 1 | -0.03em | Hero statistics |

### Typography Rules

- Minimum size: 11px (overline). Never smaller.
- Never invent sizes outside this scale.
- Max body text line length: 680px.
- Weight decreases with size: display/h1 = 700-800, h3-h5 = 600, body = 400.
- Line height increases as size decreases: 1.1 → 1.6.
- Letter spacing widens as size decreases: -0.025em → 0.08em.

### Responsive Typography

| Token | Mobile (< 640px) | Desktop (≥ 1024px) |
|---|---|---|
| `display` | 28px | 36px |
| `h1` | 24px | 28px |
| `h2` | 20px | 22px |
| `h3` | 17px | 18px |
| `score` | 24px | 28px |
| `score-lg` | 28px | 36px |
| `hero-number` | 36px | 48px |
| `stat-number` | 20px | 24px |

All other tokens constant across breakpoints.

## 4. Spacing

Base unit: **4px**. Every value is a multiple. No arbitrary values.

| Token | Value | Usage |
|---|---|---|
| `space-0` | 0px | — |
| `space-0.5` | 2px | Icon-to-text inline gap |
| `space-1` | 4px | Badge/pill padding |
| `space-1.5` | 6px | Small icon padding |
| `space-2` | 8px | Table cells, tags, icon margins |
| `space-3` | 12px | Card content gap |
| `space-4` | 16px | Cards, inputs, mobile page padding |
| `space-5` | 20px | Desktop card padding |
| `space-6` | 24px | Group separation, tablet padding |
| `space-8` | 32px | Desktop page padding |
| `space-10` | 40px | Large padding |
| `space-12` | 48px | Section separation (mobile) |
| `space-16` | 64px | Section separation (desktop) |
| `space-20` | 80px | Major page divisions |
| `space-24` | 96px | Hero section padding |

### Spacing Application

| Context | Padding | Gap |
|---|---|---|
| Page horizontal | 16px mob / 24px tab / 32px lap / 40px desk | — |
| Navbar | 12px v, 16px h | 8px items |
| Card | 16px mob / 20px desk | 12px internal |
| Card grid | — | 12px mob / 16px tab / 20px desk |
| Table cell | 8px v, 12px h | — |
| Button (md) | 8px v, 16px h | 8px icon-text |
| Button (sm) | 6px v, 12px h | 6px icon-text |
| Button (lg) | 12px v, 24px h | 8px icon-text |
| Input | 10px v, 12px h | — |
| Badge | 2px v, 8px h | — |
| Chip | 6px v, 12px h | 8px between |
| Modal | 24px | 16px sections |
| Dropdown item | 8px v, 12px h | — |
| Toast | 12px v, 16px h | — |
| Form fields | — | 16px fields, 24px groups |
| List item | 12px v, 16px h | 0 (border) |
| Sections | — | 48px mob / 64px desk |

## 5. Color System

> Full color definitions → [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md#2-color-tokens). Application rules → [BRAND_GUIDELINES.md](./CRICCITY_BRAND_GUIDELINES.md#4-color-application-rules).

### Theme Tokens (summary)

**Light:** bg `#FFFFFF`, surface `#FFFFFF`, border `#E5E7EB`, text `#111827` / `#6B7280` / `#94A3B8`, brand `#2563EB`

**Dark:** bg `#0B1220`, surface `#111827`, elevated `#1E293B`, border `#334155`, text `#F8FAFC` / `#CBD5E1` / `#94A3B8`, brand `#2563EB`

### Match States

| State | Light | Dark |
|---|---|---|
| Live | `#22C55E` | `#4ADE80` |
| Upcoming | `#2563EB` | `#3B82F6` |
| Completed | `#6B7280` | `#94A3B8` |
| Delayed | `#F59E0B` | `#FBBF24` |
| Abandoned | `#EF4444` | `#F87171` |

### Results: Win `#22C55E`, Loss `#EF4444`, Draw `#94A3B8`, Tie `#F59E0B`, NR `#94A3B8`

## 6. Border Radius

| Token | Value | Usage |
|---|---|---|
| `radius-none` | 0px | Full-width tables |
| `radius-sm` | 4px | Badges, tags |
| `radius-md` | 6px | Buttons, inputs, chips, dropdowns |
| `radius-lg` | 8px | Cards, modals, toasts, search, table containers |
| `radius-xl` | 12px | Large cards, dialogs |
| `radius-2xl` | 16px | Bottom sheets (top corners) |
| `radius-full` | 9999px | Avatars, pills, toggles |

**Nesting:** Inner radius = outer radius - padding. If negative, use standard radius.

## 7. Shadows

Structural only — communicate elevation. If noticeable before content, too heavy.

| Token | Light Mode | Dark Mode |
|---|---|---|
| `shadow-none` | `none` | `none` |
| `shadow-xs` | `0 1px 2px rgba(0,0,0,0.04)` | `0 1px 2px rgba(0,0,0,0.12)` |
| `shadow-sm` | `0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)` | `0 1px 3px rgba(0,0,0,0.2), 0 1px 2px rgba(0,0,0,0.15)` |
| `shadow-md` | `0 4px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04)` | `0 4px 6px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.12)` |
| `shadow-lg` | `0 10px 15px rgba(0,0,0,0.05), 0 4px 6px rgba(0,0,0,0.03)` | `0 10px 15px rgba(0,0,0,0.2), 0 4px 6px rgba(0,0,0,0.1)` |
| `shadow-xl` | `0 20px 25px rgba(0,0,0,0.06), 0 8px 10px rgba(0,0,0,0.04)` | `0 20px 25px rgba(0,0,0,0.25), 0 8px 10px rgba(0,0,0,0.15)` |

### Elevation

| Level | Shadow | Light Bg | Dark Bg | Usage |
|---|---|---|---|---|
| 0 | none | `--background` | `--background` | Page bg |
| 1 | none/xs | `--surface` | `--surface` | Cards in lists |
| 2 | sm | `--surface` | `--surface` | Standalone cards |
| 3 | md | `--surface-elevated` | `--surface-elevated` | Dropdowns, popovers |
| 4 | lg | `--surface-elevated` | `--surface-elevated` | Modals |
| 5 | xl | `--surface-elevated` | `--surface-elevated` | Command palette |

Dark mode: also use `1px solid --border` + background differentiation since shadows are less visible.

## 8. Motion

Serves only: orientation, feedback, continuity. Never decoration.

### Durations

| Token | Value | Usage |
|---|---|---|
| `duration-instant` | 0ms | Checkbox, radio |
| `duration-fast` | 100ms | Hover, focus ring, button color |
| `duration-normal` | 150ms | Button press, chip, toggle |
| `duration-moderate` | 200ms | Dropdown, tooltip, card hover |
| `duration-slow` | 300ms | Modal, drawer, page transition |
| `duration-slower` | 400ms | Accordion (maximum allowed) |

**Hard limit:** Max 400ms single, 600ms sequential total.

### Easing

| Token | Value | Usage |
|---|---|---|
| `ease-default` | `cubic-bezier(0.2, 0, 0, 1)` | Most transitions |
| `ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Exiting elements |
| `ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | Entering elements |
| `ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Confirmations (sparingly) |

### Animation Specs

| Interaction | Property | Duration | Easing |
|---|---|---|---|
| Button hover | `background-color`, `border-color` | 100ms | default |
| Button press | `scale(0.98)` | 100ms | default |
| Card hover | `box-shadow`, `translateY(-1px)` | 200ms | default |
| Dropdown open | `opacity`, `translateY(-4px)` | 200ms | out |
| Dropdown close | `opacity`, `translateY(-4px)` | 150ms | in |
| Modal open | overlay `opacity`, content `scale(0.95)` | 300ms | out |
| Modal close | `opacity`, `scale(0.95)` | 200ms | in |
| Drawer open/close | `translateX(100%)` | 300/250ms | out/in |
| Toast enter/exit | `translateY(100%)`+`opacity` / `opacity` | 300/200ms | out/in |
| Accordion expand/collapse | `height`, `opacity` | 300/250ms | default |
| Tab switch | `opacity`, indicator `transform` | 200ms | default |
| Skeleton pulse | `opacity: 0.4↔1` | 1500ms | in-out (loop) |
| Live indicator | `opacity: 0.4↔1` | 1500ms | in-out (loop) |
| Score update | `color` flash | 300ms | default |

### Reduced Motion (`prefers-reduced-motion: reduce`)

- All transitions → 0ms except skeleton/live pulses
- Skeleton pulse: opacity 0.6↔1 (reduced range)
- Live indicator continues (communicates critical state)
- No `transform` animations; `opacity` allowed at 100ms

## 9. Responsive System

### Breakpoints

| Token | Min Width | Target |
|---|---|---|
| `mobile` | 0px | Phones (320–639px) |
| `sm` | 640px | Large phones, small tablets |
| `md` | 768px | Tablets portrait |
| `lg` | 1024px | Tablets landscape, laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large desktops, ultrawide |

### Navigation by Breakpoint

| Breakpoint | Navbar | Navigation | Sidebar |
|---|---|---|---|
| < md | Sticky 56px | Bottom tab bar (fixed 56px, 5 items) | Drawer |
| md | Sticky 60px | Bottom tab bar | Drawer |
| ≥ lg | Sticky 64px | Top navbar links | Visible (collapsible) |

### Component Adaptation

| Component | Mobile | Tablet | Desktop |
|---|---|---|---|
| Match card | Full-width stacked | 2-col grid | 3-col grid/list |
| Points table | H-scroll, first col sticky | Full visible | Full + expanded stats |
| Tabs | Scrollable horizontal | Scrollable/full | All visible |
| Search | Full-screen overlay | Expanding input | Inline + dropdown |
| Modal | Full-screen/bottom sheet | Centered 560px | Centered 640px |
| Data table | H-scroll, first col sticky | H-scroll if needed | Full width |

### Touch Targets

- Minimum: 44×44px
- Minimum spacing between targets: 8px
- Table rows with actions: 48px min height

## 10. Accessibility

**Target:** WCAG 2.1 Level AA minimum, AAA for text contrast.

### Contrast Validation

| Pair | Ratio | Pass |
|---|---|---|
| `#111827` on `#FFFFFF` | 15.4:1 | AAA |
| `#6B7280` on `#FFFFFF` | 5.2:1 | AA |
| `#94A3B8` on `#FFFFFF` | 3.3:1 | AA Large only |
| `#F8FAFC` on `#0B1220` | 16.7:1 | AAA |
| `#CBD5E1` on `#0B1220` | 10.1:1 | AAA |
| `#94A3B8` on `#0B1220` | 5.9:1 | AA |
| `#2563EB` on `#FFFFFF` | 4.6:1 | AA |
| `#2563EB` on `#0B1220` | 5.2:1 | AA |

Muted text (`#94A3B8` on `#FFFFFF`) only for: text ≥18px bold/≥24px, supplementary text conveyed elsewhere, placeholders with visible labels.

### Keyboard

All interactive elements: focusable (Tab), operable (Enter/Space/arrows), visible focus state, tab order = visual order.

### Focus Ring

```css
:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
:focus:not(:focus-visible) { outline: none; }
/* Dark: outline: 2px solid #60A5FA */
```

### ARIA Patterns

| Component | Role | Key Attributes |
|---|---|---|
| Tabs | `tablist`/`tab`/`tabpanel` | `aria-selected`, `aria-controls` |
| Modal | `dialog` | `aria-modal`, `aria-labelledby`, focus trap |
| Dropdown | `menu`/`menuitem` | `aria-expanded`, `aria-haspopup` |
| Toast | `alert`/`status` | `aria-live="polite"`/`"assertive"` |
| Live score | — | `aria-live="polite"`, `aria-atomic` |
| Points table | `table` | `th scope`, `caption` |
| Navigation | `navigation` | `aria-label` |
| Breadcrumb | `navigation` | `aria-label="Breadcrumb"`, `aria-current="page"` |
| Filter chips | `group` | `aria-label`, `aria-pressed` |

### Screen Reader

- Scores: "India 182 for 4 in 20 overs" not "182/4 (20)"
- Tables: `<caption>` + proper `<th scope>` always
- Icons: decorative → `aria-hidden`; functional → `aria-label`
- Live updates: `aria-live="polite"`

## 11. Performance

### Budget

| Metric | Target | Max |
|---|---|---|
| LCP | < 1.5s | < 2.5s |
| FID | < 50ms | < 100ms |
| CLS | < 0.05 | < 0.1 |
| INP | < 100ms | < 200ms |
| TTFB | < 200ms | < 600ms |
| Page weight | < 200KB | < 500KB |
| JS bundle | < 100KB | < 200KB |
| CSS | < 50KB | < 100KB |

### Image Strategy

| Type | Loading | Format |
|---|---|---|
| Hero/above fold | `priority` | WebP + AVIF |
| Cover images | `lazy` | WebP |
| Avatars | `lazy` | WebP (48-96px) |
| Decorative | `lazy`, low quality | WebP |

### Rendering

| Page | Strategy |
|---|---|
| Homepage | SSG + ISR (60s) |
| Blog | SSG |
| Live scores | SSR + Client streaming |
| Match detail | SSR + ISR (30s) |
| Player profile | SSG + ISR (3600s) |
| Points table | SSR + ISR (300s) |
| Search | Client-side |
| Static pages | SSG |

### Rules

- Route-based code splitting (automatic in App Router)
- Heavy components: `dynamic()` imports
- Third-party scripts: `strategy="lazyOnload"`
- No barrel exports; import directly
- Animation JS: 0KB. CSS transitions/animations only. Code-split if unavoidable.

### Caching

| Resource | Duration | Strategy |
|---|---|---|
| Static assets | 1 year | Immutable, versioned |
| CSS/JS bundles | 1 year | Content-hashed |
| Static HTML | On deploy | Stale-while-revalidate |
| Live data | None | Real-time |
| Historical data | 1 hour | SWR |

## 12. SEO

### Heading Hierarchy

One `<h1>` per page. No skipped levels.

| Page | H1 Example |
|---|---|
| Homepage | "Live cricket scores, stats & news" |
| Blog post | Article title |
| Match | "India vs Australia, 3rd T20I" |
| Player | "Virat Kohli" |
| Team | "India" |
| Points table | "Points table — TG20 League 2026" |
| Search | "Search results for '{query}'" |

### Semantic HTML

| Content | Use | Never |
|---|---|---|
| Navigation | `<nav aria-label>` | `<div>` with handlers |
| Main content | `<main>` | `<div id="main">` |
| Article | `<article>` | `<div class="article">` |
| Sidebar | `<aside>` | `<div class="sidebar">` |
| Data table | `<table>` + `<thead>` + `<th>` | Grid `<div>` |
| Time | `<time datetime>` | `<span>` |

### Structured Data (JSON-LD)

| Page | Schema |
|---|---|
| Homepage | `WebSite`, `Organization` |
| Blog post | `Article`, `BreadcrumbList` |
| Player | `Person`, `BreadcrumbList` |
| Match | `SportsEvent`, `BreadcrumbList` |
| Team | `SportsTeam`, `BreadcrumbList` |

### Metadata (every page)

```html
<title>{Title} | CricCity</title>
<meta name="description" content="{150-160 chars}" />
<link rel="canonical" href="https://www.criccity.in/{path}" />
<meta property="og:title/description/url/type/image/site_name" />
<meta name="twitter:card/title/description/image" />
```

### CWV Rules

- Reserve image/embed dimensions (prevent CLS)
- `font-display: swap` with `size-adjust` fallback
- Skeleton placeholders match loaded content dimensions exactly
- Ad slots: fixed dimensions, even when empty
- Above-fold images: `priority` prop
- Third-party: never block render

## 13. Data Display

### Numbers

| Rule | Detail |
|---|---|
| Alignment | Right-aligned in tables |
| Font feature | `tabular-nums` always |
| Decimals | Consistent per column (e.g., all 2-decimal) |
| Thousands | Locale-aware: 1,234 |
| Units | Always visible (value or column header) |
| Zero | Show "0", not "—" |
| Missing | Show "—", not "0" or empty |

### Tables

- Text left, numbers right, status center
- Headers: `table-header` token, uppercase, sticky
- Min row height: 44px. Alternating rows. Hover highlight.
- Sortable: indicator icon, highlighted column
- Mobile: h-scroll, first column sticky
- Empty: "No data available"

### Score Formats

| Format | Example | Context |
|---|---|---|
| Full | India 182/4 (20.0 ov) | Detail pages |
| Compact | IND 182/4 (20) | Cards, widgets |
| Inline | 182-4 | Tables |
| Target | India need 47 from 30 balls | Live |
| Result | India won by 6 wickets | Completed |
| Overs | 20.0 | Always decimal |

### Match Card Hierarchy (priority order)

1. Match status (color-coded)
2. Teams (names + logos)
3. Score
4. Result/Status text
5. Match context (series, match #)
6. Venue
7. Time/Date

## 14. Future Architecture

### URL Architecture

```
── Core ──
/                                               Homepage
/search?q={query}                               Search Results

── Leagues ──
/leagues                                        All Leagues
/leagues/{league-slug}                          League Overview
/leagues/{league-slug}/fixtures/{season}        Season Fixtures
/leagues/{league-slug}/matches/{season}         Season Matches
/leagues/{league-slug}/teams/{season}           Season Teams
/leagues/{league-slug}/points-table/{season}    Points Table
/leagues/{league-slug}/orange-cap/{season}      Orange Cap
/leagues/{league-slug}/purple-cap/{season}      Purple Cap
/leagues/{league-slug}/stats/{season}           Season Statistics
/leagues/{league-slug}/venues/{season}          Season Venues
/leagues/{league-slug}/records/{season}         Season Records
/leagues/{league-slug}/news/{season}            Season News

    Example: /leagues/ipl/fixtures/2026

── Matches ──
/matches/{match-slug}                           Match Overview
/matches/{match-slug}/scorecard                 Full Scorecard

── Venues ──
/venues                                         All Venues
/venues/{venue-slug}                            Profile

── Blog ──
/blog                                           Landing
/blog/{slug}                                    Article

── Static ──
/about  /contact  /privacy-policy  /terms
```

### Scale Targets

| Entity | Scale |
|---|---|
| Matches | 10,000+/year |
| Players | 100,000+ |
| Teams | 500+ |
| Venues | 10,000+ |
| Series | 1,000+/year |
| Articles | 10,000+ |
| DAU | Millions |
| Concurrent live | 100,000+ |

### Future Modules

Live scores, Scorecards, Player profiles, Team pages, Series/Tournament, Fantasy, Search, AI Assistant, Predictions, Venue pages, Records, Rankings, Statistics, PWA, Native apps, Notifications, User accounts, Admin/CMS, Advertising.

### Platform Consistency

- Tokens (colors, spacing, type, radius) identical across platforms
- Component behavior identical
- Navigation adapts to platform conventions
- Native apps may use platform fonts (SF Pro, Roboto) but same size/weight scale
