# CricCity Component Guidelines

Anatomy, states, variants, specs for every UI and cricket component. Tokens referenced here are defined in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

## 1. Architecture Principles

### Hierarchy

| Tier | Description | Examples |
|---|---|---|
| Primitive | Single-purpose, unstyled, accepts tokens | Button, Input, Badge, Avatar, Icon |
| Composite | Combines primitives into a pattern | SearchBar, MatchCard |
| Page-Level | Full sections from composites | MatchListSection, PointsTableSection |

### API Conventions

1. Props over config objects — `variant="secondary"` not `config={{...}}`
2. Children for content, not a `label` prop (except form elements)
3. Consistent size prop: `sm | md | lg`, `md` default
4. Consistent variant prop: `primary | secondary | ghost | danger`
5. Forward refs to root DOM element
6. Spread `...rest` onto root element
7. Accessible by default (ARIA, keyboard, focus — no extra config)
8. Server Component by default; Client only when interactive

### State Format

`Default → Hover → Active → Focus → Disabled → Loading → Error` — only relevant states documented per component.

## 2. Navigation Components

### Navbar

Persistent top nav, every page.

```
┌──────────────────────────────────────────────────────────────┐
│ [Logo]  [Search........................]  [Nav Items]  [User]│
└──────────────────────────────────────────────────────────────┘
```

| Property | Mobile | Desktop |
|---|---|---|
| Height | 56px | 64px |
| Position | sticky top:0 | sticky top:0 |
| Background | `--color-surface` | same |
| Border | bottom 1px `--color-border` | same |
| Z-index | `--z-navbar` (30) | same |
| Padding-x | `--space-4` (16px) | `--space-10` (40px) |
| Shadow | `--shadow-xs` on scroll | same |
| Content max-width | 100% | `--container-2xl` (1440px), centered |

**Logo:** "CRICCITY" wordmark, `--text-h3` (18px/600), `--color-text-primary`, links to `/`, min-width 120px.

**Search (desktop, ≥lg):** max-width `--width-search-desktop` (480px), height `--height-input` (40px), bg `--color-background-secondary`, border 1px `--color-border`, radius `--radius-lg` (8px), placeholder "Search players, teams, matches...", focus border → `--color-border-brand`, search icon `--icon-sm` left-inset.

**Search (mobile):** collapses to icon button → full-screen overlay, auto-focus, recent searches, close button.

**Nav items (desktop):** Home, Live, Matches, Series, News, Rankings. `--text-nav` (14px/500). Color: `--color-text-secondary` default, `--color-brand` active with 2px bottom border. Hover: `--color-text-primary`. Gap `--space-2` (8px), item padding-x `--space-3` (12px).

**Nav items (mobile):** hamburger icon → right drawer.

**Behavior:** scroll >64px adds `--shadow-xs`; optional auto-hide on scroll-down; optional backdrop-blur on scroll.

### Bottom Navigation (Mobile)

```
┌─────────────────────────────────────────┐
│  [Home]  [Live]  [Matches] [News] [More]│
└─────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Height | 56px + safe-area-inset-bottom |
| Position | fixed bottom:0, width 100% |
| Background | `--color-surface` |
| Border | top 1px `--color-border` |
| Z-index | `--z-navbar` (30) |
| Visible | below `breakpoint-lg` (1024px) only |
| Max items | 5 |

**Tab item:** icon `--icon-md` (20px); label `--font-size-xs` (11px) / `--font-weight-medium` (500); default color `--color-text-muted`, active `--color-brand` (both icon+label); icon above label centered; touch target full slot width × 56px min.

**Items:** Home (`/`) · Live (`/live`, live dot when active) · Matches (`/matches`) · News (`/news`) · More (bottom sheet, secondary nav).

**Live dot:** 6px `--color-live` circle, top-right of Live icon.

**Safe area:** background extends into inset; interactive elements stay above it.

### Sidebar

Desktop contextual nav (series/team/player sections).

| Property | Value |
|---|---|
| Width | `--width-sidebar` (280px); collapsed 64px |
| Position | sticky, top:64px |
| Height | `calc(100vh - 64px)` |
| Background | `--color-background-secondary` |
| Border | right 1px `--color-border` |
| Visible | `breakpoint-lg`+; below → off-canvas drawer from left |
| Padding | `--space-4` (16px) |

**Item:** height 40px; padding `--space-2`/`--space-3`; radius `--radius-md` (6px); font `--text-body` (14px/400); color default `--color-text-secondary`, active `--color-brand`; bg default transparent, hover `--color-surface-hover`, active `--color-brand-subtle`; icon `--icon-md`, `--space-3` gap.

**Sections:** separated by 1px `--color-border-subtle`; title `--text-overline` (11px/600/uppercase, `--color-text-muted`); `--space-6` (24px) between sections.

### Breadcrumb

Below navbar, interior pages.

| Property | Value |
|---|---|
| Font | `--text-caption` (12px/400) |
| Color | `--color-text-muted`; current: `--color-text-primary`, no link |
| Separator | `/` or chevron-right (12px), `--color-text-muted`, `--space-2` gap each side |
| Link hover | `--color-brand` |
| Mobile truncation | `... / Parent / Current` |
| ARIA | `nav[aria-label="Breadcrumb"]`, `aria-current="page"` on last |

### Tabs

| Property | Value |
|---|---|
| Height | 40px |
| Background | transparent |
| Border | bottom 1px `--color-border` (full width) |
| Overflow | horizontal scroll on mobile, no wrap, edge fade when scrollable |

**Item:** font `--text-nav` (14px/500); color default `--color-text-secondary`, hover `--color-text-primary`, active `--color-brand`; padding-x `--space-3`; active indicator 2px bottom border `--color-brand`, `--duration-moderate` (200ms) transition; ARIA `role="tab"`/`aria-selected`, parent `role="tablist"`.

**Keyboard:** ←/→ move between tabs, Home/End jump first/last, Tab exits tablist.

### Pagination

```
┌─────────────────────────────────────────────────┐
│  [←]  [1] [2] [3] ... [10] [→]   Page 1 of 10  │
└─────────────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Item size | 36×36px |
| Radius | `--radius-md` (6px) |
| Font | `--text-body` (14px/400) |
| Color default / active / hover / disabled | `--color-text-secondary` / `--color-brand-text` on `--color-brand` bg / `--color-text-primary` on `--color-surface-hover` / `--color-text-muted` no cursor |
| Gap | `--space-1` (4px) |
| Truncation | first, last, current±1, `...` |
| Info text | "Page {n} of {total}", `--text-caption` |

## 3. Layout Components

### Card

Fundamental content container.

| Property | Value |
|---|---|
| Background | `--color-surface` |
| Border | 1px `--color-border` |
| Radius | `--radius-lg` (8px) |
| Shadow rest/hover | `--shadow-sm` / `--shadow-md` |
| Padding | `--space-4` (16px) mobile, `--space-5` (20px) desktop |
| Transition | `box-shadow --duration-moderate --ease-default` |

**Variants:** `flat` (no shadow, border only) · `elevated` (`--shadow-md` rest / `--shadow-lg` hover) · `interactive` (pointer, hover lift `translateY(-1px)`) · `outlined` (no shadow, `--color-border-strong`) · `ghost` (no border/shadow/bg).

**States:** hover(interactive) shadow↑ + lift; active shadow→rest, lift 0; loading → skeleton; empty → centered message.

### Section

```
┌────────────────────────────────────────┐
│ OVERLINE                               │
│ Section Title                    [CTA] │
│ [Content area]                         │
└────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Margin-top | `--space-12` (48px) mobile, `--space-16` (64px) desktop |
| Title | `--text-h2` (22px/700) |
| Overline | `--text-overline` (11px/600/uppercase), `--color-text-muted` |
| Title→content gap | `--space-4` mobile, `--space-5` desktop |
| CTA | right-aligned, `--text-body` (14px), `--color-brand`, linked |
| Element | `<section>` with heading |

### Hero Banner

| Property | Value |
|---|---|
| Width | full viewport |
| Padding-y | `--space-16` (64px) mobile, `--space-24` (96px) desktop |
| Padding-x | page-level |
| Content max-width | `--container-2xl` (1440px), centered |
| Background | `--color-background-secondary` or image + overlay |
| Title | `--text-display` (28px mobile / 36px desktop, 800) |
| Subtitle | `--text-body-lg` (16px/400), `--color-text-secondary` |
| Title→subtitle gap | `--space-3` (12px) |
| Subtitle→CTA gap | `--space-6` (24px) |

**Variants:** `minimal` (solid bg, text only) · `image` (bg image, 60% dark overlay) · `split` (text/image, stacks on mobile).

### Skeleton

Every async component needs one.

| Property | Value |
|---|---|
| Background | `--color-background-secondary` |
| Radius | matches replaced element |
| Animation | pulse opacity 0.4↔1, 1500ms ease-in-out |
| Reduced motion | opacity 0.6↔1 |

| Type | Shape | Dimensions |
|---|---|---|
| Text line | Rect | height = font size; width 100/80/60% alternating |
| Heading | Rect | height = heading size; width 50–70% |
| Avatar | Circle | matches avatar size |
| Image | Rect | matches aspect ratio |
| Card | Rect | matches card dims |
| Table row | Rects | matches column widths |
| Button | Rect | matches button dims |

**Rule:** exact dimension match required (no CLS).

## 4. Content Components

### News Card / Blog Card

Grid variant:
```
┌────────────────────────┐
│ [Cover Image 16:9]     │
├────────────────────────┤
│ CATEGORY               │
│ Article Title Goes Here│
│ Short excerpt text...  │
│ Author · Jan 15, 2026  │
└────────────────────────┘
```

| Property | Value |
|---|---|
| Container | Card `interactive` |
| Image | 16:9, `object-fit:cover`, lazy, radius inherits card top |
| Category | `--text-overline` (11px/uppercase), `--color-brand` |
| Title | `--text-h3` (18px/600), `--color-text-primary`, max 2 lines clamp |
| Excerpt | `--text-body-sm` (13px), `--color-text-secondary`, max 2 lines clamp |
| Meta | `--text-caption` (12px), `--color-text-muted` |
| Internal gap | `--space-3` (12px) |
| Padding below image | `--space-4` (16px) |

**List (compact) variant:** horizontal, 80×80px thumbnail (`--radius-md`) + text, no excerpt, title max 2 lines, ~80px height.

### Badge

| Property | Value |
|---|---|
| Height | 20px |
| Padding | `--space-1`/`--space-2` |
| Font | `--font-size-xs` (11px), `--font-weight-medium` (500) |
| Radius | `--radius-sm` (4px) |
| Case | sentence case |

| Variant | Background | Text |
|---|---|---|
| `default` | `--color-background-secondary` | `--color-text-secondary` |
| `brand` | `--color-brand` | `--color-brand-text` |
| `success` | `--color-success-subtle` | `--color-success-text` |
| `danger` | `--color-danger-subtle` | `--color-danger-text` |
| `warning` | `--color-warning-subtle` | `--color-warning-text` |
| `live` | `--color-success` | white |
| `orange-cap` | `--color-orange-cap-subtle` | `--color-orange-cap` |
| `purple-cap` | `--color-purple-cap-subtle` | `--color-purple-cap` |
| `gold` | `--color-gold-subtle` | `--color-gold` |

**Live badge:** pulsing 6px `--color-live` dot.

### Avatar

| Property | SM | MD | LG | XL |
|---|---|---|---|---|
| Size | 32px | 40px | 56px | 80px |
| Radius | full | full | full | full |
| Border | 1px | 1px | 2px | 2px |
| Fallback font | 11/500 | 13/500 | 16/600 | 20/600 |

**Team logo variant:** square, `--radius-md`, bg `--color-background-secondary`, logo centered, 4px padding.

**Fallback:** initials/abbreviation on `--color-background-secondary`, text `--color-text-secondary`.

**Group:** overlap 25% diameter, max 5 shown + `+N` badge.

### Filter Chips

```
┌────────────────────────────────────────────────────────────┐
│ [All ✓] [T20I] [ODI] [Test] [IPL] [BBL] [CPL]  →         │
└────────────────────────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Height | `--height-chip` (32px) |
| Padding | `--space-1.5`/`--space-3` |
| Font | `--text-body-sm` (13px/400) |
| Radius | `--radius-md` (6px) |
| Border | 1px `--color-border` unselected, none selected |
| Bg / text unselected | transparent / `--color-text-secondary` |
| Bg / text selected | `--color-brand` / `--color-brand-text` |
| Gap | `--space-2` (8px) |
| Overflow | horizontal scroll, no wrap |
| ARIA | `role="group"`, `aria-pressed` per chip |

## 5. Data Display Components

### Table

Primary data component (points tables, stats, scorecards, leaderboards, records).

| Property | Value |
|---|---|
| Border | 1px `--color-border` outer, `--radius-lg` + overflow:hidden |
| Header bg | `--color-background-secondary` |
| Header font | `--text-table-header` (12px/600/uppercase), `--color-text-muted` |
| Cell font | `--text-table-cell` (13px/400); primary `--color-text-primary`, secondary `--color-text-secondary` |
| Row height min | `--height-table-row` (44px) |
| Cell padding | `--space-2`/`--space-3` |
| Row border | bottom 1px `--color-border-subtle` |
| Alternating rows | even: `--color-background-secondary` |
| Row hover | `--color-surface-hover` |
| Sortable header | pointer, icon on hover, active column highlighted |
| Alignment | text left, numbers right, badges center |
| Numbers | `font-variant-numeric: tabular-nums` |
| Responsive | horizontal scroll, first column sticky |
| Sticky header | stays visible on vertical scroll |
| Empty state | centered "No data available" + muted icon |

**Sticky first column (mobile):** `position:sticky; left:0`, bg `--color-surface`, right border 1px `--color-border`, subtle right shadow.

### Stat Card

```
┌──────────────────┐
│ STAT LABEL       │
│ 1,247            │
│ +12% from last   │
└──────────────────┘
```

| Property | Value |
|---|---|
| Container | Card `flat` |
| Label | `--text-stat-label` (12px/400), `--color-text-muted` |
| Value | `--text-stat-number` (24px/700), `--color-text-primary` |
| Delta | `--text-caption` (12px); `--color-text-success`/`--color-text-danger` |
| Delta icon | arrow up/down, `--icon-xs` (12px) |
| Gaps | `--space-1` label→value, `--space-1` value→delta |
| Grid | 2 col mobile, 4 col desktop |

### Ranking Card

```
┌─────────────────────────────────────────────┐
│ #1  [↑2] [Avatar] Player Name   Rating: 892│
└─────────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Layout | position → movement → avatar → name → value |
| Position | `--text-h4` (16px/600), `--color-text-primary` |
| Movement up/down/same | `--color-text-success`+▲+"+N" / `--color-text-danger`+▼+"-N" / `--color-text-muted`+dash |
| Name | `--text-body` (14px/400) |
| Value | `--text-body` (14px/600) |
| Row height | 56px |
| Separator | 1px `--color-border-subtle` |

## 6. Form Components

### Input

| Property | Value |
|---|---|
| Height | `--height-input` (40px) |
| Padding | `--space-input-y`/`--space-input-x` (10/12px) |
| Font | `--text-body` (14px/400) |
| Background | `--color-surface` |
| Border | 1px `--color-border` |
| Radius | `--radius-md` (6px) |
| Placeholder | `--color-text-muted` |
| Focus border/ring | `--color-border-brand` / `--ring-offset` |
| Error border/text | `--color-danger` / `--text-caption` `--color-danger-text` below input |
| Disabled | 40% opacity, `--color-background-secondary` bg |
| Transition | `border-color --duration-fast --ease-default` |
| Width | 100% |

**Prefix/suffix icon:** `--icon-sm` (16px) inset; add `--space-8` (32px) padding on icon side; color `--color-text-muted` → `--color-text-secondary` on focus.

| Size | Height | Font |
|---|---|---|
| sm | 32px | 13px |
| md | 40px | 14px |
| lg | 48px | 16px |

### Search Bar

| Property | Value |
|---|---|
| Base | Input + search icon prefix |
| Icon | `--icon-md`, left |
| Clear button | X icon, shown when non-empty, right |
| Radius | `--radius-lg` (8px) |
| Desktop width | `--width-search-desktop` (480px) |
| Shortcut | `/` to focus |

**Results dropdown:** below, full width; bg `--color-surface-elevated`; shadow `--shadow-lg`; border 1px `--color-border`; radius `--radius-lg`; max-height 400px scroll; item height 48px; sections "Players/Teams/Matches/News" with overline headers; item = icon/avatar + name/context, keyboard nav; empty "No results for '{query}'"; loading = skeletons.

### Dropdown / Select

| Property | Value |
|---|---|
| Trigger | Input-style + chevron-down |
| Height | `--height-input` (40px) |
| Menu width | min trigger width, max `--width-dropdown-lg` (320px) |
| Menu bg/shadow/border/radius | `--color-surface-elevated` / `--shadow-md` / 1px `--color-border` / `--radius-lg` |
| Menu max-height | 280px scroll |
| Menu z-index | `--z-dropdown` (10) |
| Menu animation | fade+slide down, 200ms `--ease-out` |

**Option:** height 36px; padding `--space-2`/`--space-3`; font `--text-body`; color `--color-text-primary`; hover bg `--color-surface-hover`; selected bg `--color-brand-subtle` + checkmark `--color-brand`; radius `--radius-sm`.

### Button

| Property | SM | MD | LG |
|---|---|---|---|
| Height | 32px | 40px | 48px |
| Padding-x | 12px | 16px | 24px |
| Padding-y | 6px | 8px | 12px |
| Font size | 13px | 14px | 16px |
| Font weight | 500 | 500 | 500 |
| Icon size | 16px | 16px | 20px |
| Icon gap | 6px | 8px | 8px |
| Radius | `--radius-md` (6px) | same | same |
| Min width | 64px | 80px | 96px |

| Variant | Default | Hover | Active |
|---|---|---|---|
| `primary` | bg `--color-brand`, white text | `--color-brand-hover` | `--color-brand-active` |
| `secondary` | bg `--color-surface`, border `--color-border`, text `--color-text-primary` | `--color-surface-hover` | `--color-surface-active` |
| `ghost` | transparent, text `--color-text-secondary` | `--color-surface-hover` | `--color-surface-active` |
| `danger` | bg `--color-danger`, white text | darker red | darkest red |
| `brand-ghost` | transparent, text `--color-brand` | `--color-brand-subtle` | darker subtle |

**Icon-only:** square (w=h), centered icon, `aria-label` required, sizes 32/36/44px (sm/md/lg).

**Loading:** spinner replaces icon or sits left of text; text dimmed; button disabled; spinner size = icon size.

**Full-width:** 100% on mobile for primary CTAs, auto on desktop.

## 7. Feedback Components

### Toast / Notification

| Property | Value |
|---|---|
| Position | bottom-right desktop, bottom-center mobile |
| Width | `--width-toast` (360px) desktop, `calc(100% - 32px)` mobile |
| Padding | `--space-3`/`--space-4` |
| Background | `--color-surface-elevated` |
| Border | 1px `--color-border` |
| Radius | `--radius-lg` (8px) |
| Shadow | `--shadow-lg` |
| Z-index | `--z-toast` (60) |
| Font | `--text-body` (14px) |
| Duration | 5s auto-dismiss; errors persist |
| Enter/exit | slide+fade 300ms `--ease-out` / fade 200ms `--ease-in` |
| Stacking | newest bottom, max 3 visible |
| ARIA | `role="status"`, `aria-live="polite"`/`"assertive"` for errors |

| Variant | Left border (3px) | Icon |
|---|---|---|
| `info` | `--color-brand` | info circle |
| `success` | `--color-success` | check circle |
| `warning` | `--color-warning` | alert triangle |
| `error` | `--color-danger` | X circle |

**Dismiss:** X button right, hover-visible desktop / always mobile.

### Empty State

| Property | Value |
|---|---|
| Layout | centered |
| Icon | `--icon-2xl` (48px), `--color-text-muted` |
| Title | `--text-h4` (16px/600), `--color-text-primary` |
| Description | `--text-body` (14px), `--color-text-secondary` |
| Action | optional, `--space-4` gap below description |
| Gaps | `--space-3` icon→title, `--space-2` title→description |
| Padding-y min | `--space-12` (48px) |

**Examples:** search "No results for 'xyz'" / "Try adjusting your search terms"; matches "No matches scheduled" / "Check back later"; favorites "No favorites yet" / "Star matches and teams to see them here".

## 8. Overlay Components

### Modal / Dialog

| Property | Value |
|---|---|
| Overlay | `rgba(0,0,0,.5)` light / `.7` dark |
| Z-index | `--z-overlay` (40) backdrop, `--z-modal` (50) content |
| Background | `--color-surface-elevated` |
| Radius | `--radius-xl` (12px) |
| Shadow | `--shadow-xl` |
| Padding | `--space-6` (24px) |
| Width | `--width-modal-sm/md/lg` |
| Max height | `calc(100vh - 96px)`, scrollable |
| Enter | overlay fade 300ms; content fade+scale from 0.95, 300ms `--ease-out` |
| Exit | overlay fade 200ms; content fade+scale to 0.95, 200ms `--ease-in` |
| Focus trap | Tab cycles within modal |
| Close | X top-right, Escape, overlay click (non-destructive only) |
| ARIA | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` |

**Mobile:** full-screen or bottom-sheet. Bottom sheet: slide up, `--radius-2xl` (16px) top corners, drag handle. Full-screen: no radius, close/back top-left.

**Sections:** Header (title `--text-h3` + optional subtitle + close) · Body (scrollable) · Footer (right-aligned buttons, `--space-3` gap).

### Tooltip

| Property | Value |
|---|---|
| Background | `--color-surface-elevated` (inverted in dark mode) |
| Text | `--text-caption` (12px/400) |
| Padding | `--space-1.5`/`--space-2` |
| Radius | `--radius-md` (6px) |
| Shadow | `--shadow-md` |
| Max width | 240px |
| Z-index | `--z-tooltip` (70) |
| Arrow | 6px CSS triangle |
| Enter/exit | fade 200ms, 300ms delay / fade 100ms, no delay |
| ARIA | `role="tooltip"`, `aria-describedby` on trigger |

**Rule:** supplementary info only — essential info goes inline.

## 9. Cricket-Specific Components

### Match Card

Most important component in CricCity.

```
┌─────────────────────────────────────────────────┐
│ [LIVE ●]  T20I · Match 3 of 5                   │
├─────────────────────────────────────────────────┤
│ [🏏] India          IND     182/4   (20.0 ov)  │
│ [🏏] Australia      AUS     145/8   (17.2 ov)  │
├─────────────────────────────────────────────────┤
│ India need 38 runs from 16 balls                │
│ Venue: MCG, Melbourne                           │
└─────────────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Container | Card `interactive` |
| Header | status badge + format + info, `--text-caption` |
| Team row height min | 48px |
| Team logo | Avatar sm (32px), team variant |
| Team name | `--text-body` (14px/500) |
| Team abbr | `--text-body-sm` (13px/400), `--color-text-muted` |
| Score | `--text-score` (28px/700), right-aligned, tabular-nums |
| Overs | `--text-caption` (12px), `--color-text-muted` |
| Status text | `--text-body-sm` (13px/500) below teams |
| Venue text | `--text-caption`, `--color-text-muted` |
| Winning team | `--font-weight-semibold` (600), subtle highlight |
| Padding | `--space-4` (16px) |
| Row separator | 1px `--color-border-subtle` |

| Variant | Difference |
|---|---|
| `live` | pulsing live badge, real-time score, status text |
| `upcoming` | start time prominent, toss info, "Starts in X hours" |
| `completed` | result text, winner highlighted, final scores |
| `compact` | reduced padding, no venue, single-line teams |

### Live Match Card (Expanded)

Extends Match Card, used for homepage feature / live scores.

| Element | Spec |
|---|---|
| Current batters | names + scores below team score |
| Current bowler | name + figures |
| Recent balls | last 6, small circles (dot/1/2/4/6/W) |
| Run rate | current + required, `--text-caption` |
| Partnership | runs + balls |
| Last wicket | brief dismissal |

**Ball indicator colors:**

| Result | Style | Label |
|---|---|---|
| Dot | `--color-text-muted` bg, white text | 0 |
| 1/2/3 | `--color-surface-hover` bg, primary text | 1,2,3 |
| Four | `--color-brand-subtle` bg, `--color-brand` text | 4 |
| Six | `--color-brand` bg, white text | 6 |
| Wicket | `--color-danger` bg, white text | W |
| Wide/No ball | `--color-warning-subtle` bg, `--color-warning-text` | wd, nb |

### Score Card (Full)

**Batting columns:** Batter (left, 35%min, name 500wt) · Dismissal (left, 25%min, secondary color) · R (right, 8%, 600wt) · B (right, 8%) · 4s (right, 6%) · 6s (right, 6%) · SR (right, 8%). All `--text-table-cell`.

**Bowling columns:** Bowler (left, 35%min, 500wt) · O (right, 10%) · M (right, 8%) · R (right, 8%) · W (right, 8%, 600wt) · Econ (right, 10%). All `--text-table-cell`.

**Special rows:** not-out batter → semibold name + brand left border; top scorer / best bowler → semibold name; fall of wickets → compact row, `--text-caption`; extras → single row `--text-body-sm`, breakdown in parens; total → `--text-body` bold.

### Points Table

| Column | Align | Content |
|---|---|---|
| # | Center | position, 16px |
| Team | Left | logo 24px + name (desktop) / abbr (mobile) |
| P | Right | matches played |
| W | Right | wins, `--color-text-success` |
| L | Right | losses, `--color-text-danger` |
| NR | Right | no results |
| NRR | Right | net run rate, +/- colored |
| Pts | Right | bold, `--color-text-primary` |
| Form | Center | last 5 as colored letters |

**Qualification zones:** qualified → left border 3px `--color-success`; elimination → 3px `--color-danger`; zone separator 2px `--color-border`.

**Form indicator:** 20px circle, 4px gap — W: `--color-result-win` bg/white · L: `--color-result-loss` bg/white · NR: `--color-result-nr` bg/white "–" · D: `--color-result-draw` bg/white.

### Orange Cap Card

| Property | Value |
|---|---|
| Header bg / accent | `--color-orange-cap-subtle` / left border 4px `--color-orange-cap` |
| Title | "Orange Cap" + bat icon, `--text-h3`, `--color-orange-cap` |
| Leader row | larger avatar, `--text-stat-number` for runs |
| Columns | Rank, Player, Team, Matches, Runs, SR, Avg |
| Row 1 highlight | `--color-orange-cap-subtle` bg |

### Purple Cap Card

| Property | Value |
|---|---|
| Header bg / accent | `--color-purple-cap-subtle` / left border 4px `--color-purple-cap` |
| Title | "Purple Cap" + ball icon, `--text-h3`, `--color-purple-cap` |
| Leader row | larger avatar, `--text-stat-number` for wickets |
| Columns | Rank, Player, Team, Matches, Wickets, Econ, Avg |
| Row 1 highlight | `--color-purple-cap-subtle` bg |

### Player Card

```
┌────────────────────────────────────────┐
│ [Avatar LG]  Player Name               │
│              Team · Role                │
│              ─────────────              │
│              Matches  Runs    Avg       │
│              52       2,341   48.77     │
└────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Container | Card `interactive` |
| Avatar | `--height-avatar-lg` (56px) |
| Name | `--text-h3` (18px/600) |
| Team/Role | `--text-body-sm` (13px), `--color-text-secondary` |
| Stats layout | 3-col grid below name |
| Stat value | `--text-stat-number` (24px/700) |
| Stat label | `--text-stat-label` (12px), `--color-text-muted` |
| Separator | 1px `--color-border-subtle` |

### Team Card

```
┌────────────────────────────────────────┐
│ [Team Logo MD]  Team Full Name         │
│                 Country · ICC Rank #3  │
│                 Format badges          │
└────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Container | Card `interactive` |
| Logo | 40px square, `--radius-md` |
| Name | `--text-h3` (18px/600) |
| Country/Rank | `--text-body-sm`, `--color-text-secondary` |
| Format badges | Badge per format played |

### Venue Card

```
┌────────────────────────────────────────┐
│ [Venue Image 16:9]                     │
│ Venue Name                             │
│ City, Country                          │
│ Capacity: 68,000 · Established: 1853  │
└────────────────────────────────────────┘
```

### Over Summary

```
Over 15: [1] [0] [4] [0] [W] [6]  = 11 runs
```

Ball indicators: same colors as Live Match Card.

| Property | Value |
|---|---|
| Layout | over# left, balls center, runs right |
| Ball size | 28px circles |
| Ball gap | `--space-1` (4px) |
| Over number | `--text-body-sm` (13px/500) |
| Runs total | `--text-body-sm` (13px/600) |

### Score Timeline

- Horizontal timeline, phase markers (powerplay/middle/death)
- Cumulative run line graph; wicket markers red dots
- Milestone markers (50, 100, 150...)
- X-axis: overs (0–20 T20 / 0–50 ODI); Y-axis: cumulative runs
- Phase backgrounds: alternating `--color-background-secondary`

### Partnership Card

```
┌────────────────────────────────────────────────┐
│ Partnership: 87 runs (52 balls)                │
│ [Avatar] Player A: 54 (32)  ████████████████   │
│ [Avatar] Player B: 33 (20)  ██████████         │
│ Run rate: 10.04 · Contribution: 62% / 38%     │
└────────────────────────────────────────────────┘
```

**Bar:** proportional per batter; primary scorer `--color-brand`, other `--color-brand-subtle` outline; height 8px, `--radius-full`.

### Player Comparison

```
┌─────────────────┬────────────┬──────────────────┐
│ [Avatar]        │  Stat      │         [Avatar] │
│ Player A        │            │         Player B │
│─────────────────┼────────────┼──────────────────│
│ 52              │ Matches    │               48 │
│ 2,341           │ Runs       │            1,987 │
└─────────────────┴────────────┴──────────────────┘
```

3-column layout. Higher value: `--color-brand` text + semibold. Stat label centered `--text-table-header`. Stat value `--text-body` (14px, 400/600 for higher). Optional proportional bar between values.

### Head to Head

```
┌──────────────────────────────────────────────────┐
│ [Logo] India         vs         Australia [Logo] │
│ Total Matches: 107                               │
│ ████████████████████████████░░░░░░░░░░░░░░░░░░░ │
│ India: 56 wins          Australia: 43 wins       │
│                    8 draws                       │
└──────────────────────────────────────────────────┘
```

Bar: proportional split by team colors (or `--color-brand` vs `--color-text-muted`).

### Tournament Bracket

SVG or CSS-grid based lines; each node = compact match card; winner connects to next round; champion border `--color-gold`; horizontal scroll mobile, full view desktop; line color `--color-border`, winner line `--color-brand`.

### Season Winners Card

```
│ 2026  [Logo] Team Name  🏆  │
│ 2025  [Logo] Team Name  🏆  │
```

Year `--text-body` (14px/600); trophy `--color-gold`, `--icon-md` (20px); team name `--text-body` (14px/500); row height 48px; separator 1px `--color-border-subtle`; most recent on top.

### Series Schedule

Grouped by date, date headers: `--text-overline` (11px/600/uppercase), `--color-text-muted`, full date format, `--space-6` above / `--space-3` below. Match items = compact match card, no venue, time on right.

### Fantasy Widget

| Property | Value |
|---|---|
| Container | Card, `--color-brand-subtle` bg |
| Title | "Create your team" / "Fantasy" |
| Content | match context + CTA |
| CTA | primary button "Play now" |
| Position | sidebar or between sections |

### League Header

```
┌──────────────────────────────────────────────────┐
│ [League Logo]  TG20 League 2026                  │
│                Season 19 · 1 Mar - 25 May 2026   │
│ [Schedule] [Standings] [Stats] [Teams] [Venues]  │
└──────────────────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Background | `--color-background-secondary` |
| Logo | 48px, `--radius-md` |
| Title | `--text-h1` (28px/700) |
| Subtitle | `--text-body` (14px), `--color-text-secondary` |
| Navigation | Tabs component |
| Padding | `--space-6` vertical, page-level horizontal |
| Border | bottom 1px `--color-border` |

### Fixture Card

```
┌────────────────────────────────────────┐
│ T20I · Match 1 of 5                   │
│ [Logo] India   vs   Australia [Logo]  │
│ 15 Jan 2026 · 14:00 IST              │
│ MCG, Melbourne                        │
└────────────────────────────────────────┘
```

"vs" `--text-body-sm`/muted; teams centered with logos; date/time `--text-body-sm`/secondary; venue `--text-caption`/muted.

### Records Display

Standard Table. Record holder name = link (`--color-brand`); value bold; date/venue `--color-text-muted`; record type as section heading above table.

### Venue Statistics

Stat card grid (2×2 mobile, 4×1 desktop): matches played, avg 1st/2nd innings score, highest/lowest totals, win batting first %, win chasing %.

## 10. Advertising Components

### Advertisement Slot

| Property | Value |
|---|---|
| Background (empty) | `--color-background-secondary` |
| Border (empty) | 1px `--color-border-subtle` |
| Label | "Advertisement", `--text-caption`, `--color-text-muted`, top-left |
| Radius | `--radius-lg` (8px) |
| Margin | `--space-6` (24px) above/below |

| Placement | Size | Position |
|---|---|---|
| Leaderboard | 728×90 desktop / 320×50 mobile | Between sections |
| Rectangle | 300×250 | Sidebar, between content |
| Native | Matches content card dims | Within feeds |

**Rules:** max 1 ad per scroll-height · never shift layout (reserved dims) · always labeled "Advertisement" · no interstitials · no auto-play video · no sticky/floating ads · empty slots show placeholder, never blank/error.

## 11. Composition Patterns

### Homepage

```
[Navbar]
[Hero Banner - minimal] Heading + subtitle + search (mobile)
[Section: Live Matches] (if any) — "LIVE NOW" overline, match card grid (live)
[Section: Upcoming Matches] — "UPCOMING" overline, fixture card grid, CTA
[Section: Latest News] — news card grid (3 col), CTA
[Ad Slot: Leaderboard]
[Section: Featured Series] — league header cards (compact)
[Footer]
[Bottom Navigation - mobile]
```

### Live Score Page

```
[Navbar]
[Section: Live Matches] — filter chips, live match cards (expanded)
[Section: Recent Results] — completed match cards (compact)
[Section: Upcoming Today] — fixture cards
[Footer]
[Bottom Navigation - mobile]
```

### Match Detail

```
[Navbar]
[Breadcrumb: Home / Series Name / Match Title]
[Match header: expanded live card or completed summary]
[Tabs: Summary / Scorecard / Commentary / Stats / Squads]
  Scorecard → innings tabs, batting table, fall of wickets, bowling table, partnerships
  Commentary → over-by-over, over summary between overs
  Stats → stat card grid, score timeline, partnerships table
[Sidebar (desktop): related matches, series standings]
[Footer]
```

### Player Profile

```
[Navbar]
[Breadcrumb: Home / Players / Player Name]
[Player header: Avatar XL + name + team + role + key stats]
[Tabs: Overview / Batting / Bowling / Fielding / Matches]
  Overview → format tabs, career stat cards, recent form (last 10), milestones timeline
  Batting → detailed stats table, average graph, positions breakdown
[Sidebar (desktop): rankings, comparisons]
[Footer]
```

## Component Development Checklist

- [ ] All states implemented (default, hover, active, focus, disabled, loading, error, empty)
- [ ] All variants implemented
- [ ] Responsive at all breakpoints
- [ ] Light + dark theme verified
- [ ] Keyboard navigation works
- [ ] Screen reader tested
- [ ] Focus management correct
- [ ] ARIA attributes present
- [ ] Touch targets ≥44px
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Skeleton matches loaded dimensions (no CLS)
- [ ] Typography uses tokens only
- [ ] Spacing uses tokens only
- [ ] Colors use tokens only
- [ ] Documented with props, variants, usage examples
