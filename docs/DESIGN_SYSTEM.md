# CricCity Design System — Token Reference

Implementation-ready token definitions. All values as CSS custom properties on `:root`, dark overrides on `[data-theme="dark"]`.

> Design rules and principles → [DESIGN_BIBLE.md](./CRICCITY_DESIGN_BIBLE.md)
> Color application rules → [BRAND_GUIDELINES.md](./CRICCITY_BRAND_GUIDELINES.md)

**Rule:** No raw values in code — only token references.

## 1. Color Tokens

### Brand

| Token | Light | Dark |
|---|---|---|
| `--color-brand` | `#2563EB` | `#2563EB` |
| `--color-brand-hover` | `#1D4ED8` | `#3B82F6` |
| `--color-brand-active` | `#1E40AF` | `#60A5FA` |
| `--color-brand-subtle` | `#EFF6FF` | `#1E3A5F` |
| `--color-brand-text` | `#FFFFFF` | `#FFFFFF` |

### Surface

| Token | Light | Dark |
|---|---|---|
| `--color-background` | `#FFFFFF` | `#0B1220` |
| `--color-background-secondary` | `#F8FAFC` | `#0F172A` |
| `--color-surface` | `#FFFFFF` | `#111827` |
| `--color-surface-elevated` | `#FFFFFF` | `#1E293B` |
| `--color-surface-hover` | `#F1F5F9` | `#1E293B` |
| `--color-surface-active` | `#E2E8F0` | `#334155` |

### Text

| Token | Light | Dark |
|---|---|---|
| `--color-text-primary` | `#111827` | `#F8FAFC` |
| `--color-text-secondary` | `#6B7280` | `#CBD5E1` |
| `--color-text-muted` | `#94A3B8` | `#94A3B8` |
| `--color-text-inverse` | `#FFFFFF` | `#111827` |
| `--color-text-brand` | `#2563EB` | `#3B82F6` |
| `--color-text-success` | `#16A34A` | `#4ADE80` |
| `--color-text-danger` | `#DC2626` | `#F87171` |
| `--color-text-warning` | `#D97706` | `#FBBF24` |

### Border

| Token | Light | Dark |
|---|---|---|
| `--color-border` | `#E5E7EB` | `#334155` |
| `--color-border-subtle` | `#F1F5F9` | `#1E293B` |
| `--color-border-strong` | `#D1D5DB` | `#475569` |
| `--color-border-brand` | `#2563EB` | `#2563EB` |

### Semantic

| Token | Light | Dark |
|---|---|---|
| `--color-success` | `#22C55E` | `#4ADE80` |
| `--color-success-subtle` | `#F0FDF4` | `#052E16` |
| `--color-success-text` | `#16A34A` | `#4ADE80` |
| `--color-danger` | `#EF4444` | `#F87171` |
| `--color-danger-subtle` | `#FEF2F2` | `#450A0A` |
| `--color-danger-text` | `#DC2626` | `#F87171` |
| `--color-warning` | `#F59E0B` | `#FBBF24` |
| `--color-warning-subtle` | `#FFFBEB` | `#451A03` |
| `--color-warning-text` | `#D97706` | `#FBBF24` |

### Cricket-Specific

| Token | Light | Dark |
|---|---|---|
| `--color-orange-cap` | `#F97316` | `#FB923C` |
| `--color-orange-cap-subtle` | `#FFF7ED` | `#431407` |
| `--color-purple-cap` | `#8B5CF6` | `#A78BFA` |
| `--color-purple-cap-subtle` | `#F5F3FF` | `#2E1065` |
| `--color-gold` | `#D4AF37` | `#D4AF37` |
| `--color-gold-subtle` | `#FDF8E8` | `#3D2E05` |
| `--color-live` | `#22C55E` | `#4ADE80` |
| `--color-upcoming` | `#2563EB` | `#3B82F6` |
| `--color-completed` | `#6B7280` | `#94A3B8` |
| `--color-delayed` | `#F59E0B` | `#FBBF24` |

### Match Results

| Token | Light | Dark |
|---|---|---|
| `--color-result-win` | `#22C55E` | `#4ADE80` |
| `--color-result-win-bg` | `#F0FDF4` | `#052E16` |
| `--color-result-loss` | `#EF4444` | `#F87171` |
| `--color-result-loss-bg` | `#FEF2F2` | `#450A0A` |
| `--color-result-draw` | `#94A3B8` | `#94A3B8` |
| `--color-result-draw-bg` | `#F1F5F9` | `#1E293B` |
| `--color-result-nr` | `#94A3B8` | `#94A3B8` |

## 2. Typography Tokens

### Font Families

| Token | Value |
|---|---|
| `--font-family-base` | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` |
| `--font-family-mono` | `'JetBrains Mono', 'Fira Code', 'Consolas', monospace` |

### Sizes

| Token | px | rem |
|---|---|---|
| `--font-size-xs` | 11 | 0.6875 |
| `--font-size-sm` | 12 | 0.75 |
| `--font-size-base` | 13 | 0.8125 |
| `--font-size-md` | 14 | 0.875 |
| `--font-size-lg` | 16 | 1 |
| `--font-size-xl` | 18 | 1.125 |
| `--font-size-2xl` | 22 | 1.375 |
| `--font-size-3xl` | 28 | 1.75 |
| `--font-size-4xl` | 36 | 2.25 |
| `--font-size-5xl` | 48 | 3 |

### Weights

| Token | Value |
|---|---|
| `--font-weight-regular` | 400 |
| `--font-weight-medium` | 500 |
| `--font-weight-semibold` | 600 |
| `--font-weight-bold` | 700 |
| `--font-weight-extrabold` | 800 |

### Line Heights

| Token | Value |
|---|---|
| `--line-height-none` | 1 |
| `--line-height-tight` | 1.1 |
| `--line-height-snug` | 1.2 |
| `--line-height-normal` | 1.3 |
| `--line-height-relaxed` | 1.4 |
| `--line-height-loose` | 1.5 |
| `--line-height-prose` | 1.6 |

### Letter Spacing

| Token | Value |
|---|---|
| `--tracking-tighter` | -0.03em |
| `--tracking-tight` | -0.02em |
| `--tracking-snug` | -0.015em |
| `--tracking-normal` | 0em |
| `--tracking-wide` | 0.01em |
| `--tracking-wider` | 0.02em |
| `--tracking-widest` | 0.03em |
| `--tracking-ultra` | 0.08em |

### Composite Text Tokens

> Full type scale with usage → [DESIGN_BIBLE.md § Typography](./CRICCITY_DESIGN_BIBLE.md#3-typography)

| Token | Size | Wt | LH | Tracking |
|---|---|---|---|---|
| `--text-display` | 36px | 800 | 1.1 | -0.025em |
| `--text-h1` | 28px | 700 | 1.2 | -0.02em |
| `--text-h2` | 22px | 700 | 1.25 | -0.015em |
| `--text-h3` | 18px | 600 | 1.3 | -0.01em |
| `--text-h4` | 16px | 600 | 1.35 | -0.005em |
| `--text-h5` | 14px | 600 | 1.4 | 0 |
| `--text-body-lg` | 16px | 400 | 1.6 | 0 |
| `--text-body` | 14px | 400 | 1.5 | 0 |
| `--text-body-sm` | 13px | 400 | 1.5 | 0 |
| `--text-caption` | 12px | 400 | 1.4 | 0.01em |
| `--text-label` | 12px | 500 | 1.3 | 0.02em |
| `--text-button` | 14px | 500 | 1 | 0.01em |
| `--text-overline` | 11px | 600 | 1.2 | 0.08em |
| `--text-nav` | 14px | 500 | 1 | 0 |
| `--text-table-header` | 12px | 600 | 1.3 | 0.03em |
| `--text-table-cell` | 13px | 400 | 1.4 | 0 |
| `--text-score` | 28px | 700 | 1.1 | -0.02em |
| `--text-score-lg` | 36px | 800 | 1.1 | -0.025em |
| `--text-stat-number` | 24px | 700 | 1.1 | -0.02em |
| `--text-stat-label` | 12px | 400 | 1.3 | 0.02em |
| `--text-hero-number` | 48px | 800 | 1 | -0.03em |

### Responsive Overrides (< 1024px)

| Token | Mobile | Desktop |
|---|---|---|
| display | 28px | 36px |
| h1 | 24px | 28px |
| h2 | 20px | 22px |
| h3 | 17px | 18px |
| score | 24px | 28px |
| score-lg | 28px | 36px |
| stat-number | 20px | 24px |
| hero-number | 36px | 48px |

## 3. Spacing Tokens

### Scale

| Token | Value |
|---|---|
| `--space-0` | 0 |
| `--space-0.5` | 2px |
| `--space-1` | 4px |
| `--space-1.5` | 6px |
| `--space-2` | 8px |
| `--space-2.5` | 10px |
| `--space-3` | 12px |
| `--space-3.5` | 14px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-7` | 28px |
| `--space-8` | 32px |
| `--space-9` | 36px |
| `--space-10` | 40px |
| `--space-12` | 48px |
| `--space-14` | 56px |
| `--space-16` | 64px |
| `--space-20` | 80px |
| `--space-24` | 96px |

### Semantic Spacing

| Token | Value |
|---|---|
| `--space-page-x-mobile` | 16px |
| `--space-page-x-tablet` | 24px |
| `--space-page-x-desktop` | 32px |
| `--space-page-x-wide` | 40px |
| `--space-page-y` | 16px |
| `--space-section-gap-mobile` | 48px |
| `--space-section-gap-desktop` | 64px |
| `--space-card-padding-mobile` | 16px |
| `--space-card-padding-desktop` | 20px |
| `--space-card-gap` | 12px |
| `--space-input-x` / `-y` | 12px / 10px |
| `--space-button-x-sm` / `-y-sm` | 12px / 6px |
| `--space-button-x-md` / `-y-md` | 16px / 8px |
| `--space-button-x-lg` / `-y-lg` | 24px / 12px |
| `--space-nav-item-gap` | 8px |
| `--space-form-field-gap` | 16px |
| `--space-form-group-gap` | 24px |
| `--space-list-item-x` / `-y` | 16px / 12px |
| `--space-table-cell-x` / `-y` | 12px / 8px |
| `--space-section-title-gap` | 16px mob / 20px desk |

## 4. Border Radius

| Token | Value |
|---|---|
| `--radius-none` | 0px |
| `--radius-sm` | 4px |
| `--radius-md` | 6px |
| `--radius-lg` | 8px |
| `--radius-xl` | 12px |
| `--radius-2xl` | 16px |
| `--radius-full` | 9999px |

## 5. Shadow Tokens

> Values for both themes → [DESIGN_BIBLE.md § Shadows](./CRICCITY_DESIGN_BIBLE.md#7-shadows)

### Focus Rings

| Token | Value |
|---|---|
| `--ring-brand` | `0 0 0 2px var(--color-brand)` |
| `--ring-offset` | `0 0 0 2px var(--color-background), 0 0 0 4px var(--color-brand)` |
| `--ring-danger` | `0 0 0 2px var(--color-danger)` |

## 6. Motion Tokens

> Duration/easing values and animation specs → [DESIGN_BIBLE.md § Motion](./CRICCITY_DESIGN_BIBLE.md#8-motion)

### Composite Transitions

| Token | Value |
|---|---|
| `--transition-colors` | `color, background-color, border-color var(--duration-fast) var(--ease-default)` |
| `--transition-shadow` | `box-shadow var(--duration-moderate) var(--ease-default)` |
| `--transition-transform` | `transform var(--duration-moderate) var(--ease-default)` |
| `--transition-opacity` | `opacity var(--duration-moderate) var(--ease-default)` |
| `--transition-all` | `all var(--duration-normal) var(--ease-default)` |

## 7. Layout Tokens

### Breakpoints

| Token | Value |
|---|---|
| `--breakpoint-sm` | 640px |
| `--breakpoint-md` | 768px |
| `--breakpoint-lg` | 1024px |
| `--breakpoint-xl` | 1280px |
| `--breakpoint-2xl` | 1536px |

### Containers

| Token | Value |
|---|---|
| `--container-sm` | 640px |
| `--container-md` | 768px |
| `--container-lg` | 1024px |
| `--container-xl` | 1280px |
| `--container-2xl` | 1440px |
| `--container-prose` | 680px |

### Z-Index

| Token | Value | Usage |
|---|---|---|
| `--z-base` | 0 | Default |
| `--z-raised` | 1 | Hover cards |
| `--z-dropdown` | 10 | Dropdowns, popovers |
| `--z-sticky` | 20 | Sticky headers |
| `--z-navbar` | 30 | Top nav |
| `--z-sidebar` | 35 | Overlay sidebar |
| `--z-overlay` | 40 | Modal backdrop |
| `--z-modal` | 50 | Modals |
| `--z-toast` | 60 | Toasts |
| `--z-tooltip` | 70 | Tooltips |
| `--z-command` | 80 | Command palette |
| `--z-max` | 9999 | System critical |

Never use raw z-index values.

### Grid Gaps

| Token | Value |
|---|---|
| `--grid-gap-sm` | 12px |
| `--grid-gap-md` | 16px |
| `--grid-gap-lg` | 20px |
| `--grid-gap-xl` | 24px |

### Content Grids

| Type | Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|---|
| Match cards | 1 | 2 | 2 | 3 |
| News cards | 1 | 2 | 3 | 3 |
| Stat cards | 2 | 2 | 4 | 4 |
| Player cards | 1 | 2 | 3 | 4 |
| Team logos | 3 | 4 | 6 | 8 |

## 8. Component Sizing

### Heights

| Token | Value |
|---|---|
| `--height-navbar` | 56px mob / 64px desk |
| `--height-bottom-nav` | 56px |
| `--height-button-sm/md/lg` | 32 / 40 / 48px |
| `--height-input / -sm / -lg` | 40 / 32 / 48px |
| `--height-chip` | 32px |
| `--height-badge` | 20px |
| `--height-avatar-sm/md/lg/xl` | 32 / 40 / 56 / 80px |
| `--height-table-row` | 44px min |
| `--height-list-item` | 48px min |
| `--height-tab` | 40px |

### Widths

| Token | Value |
|---|---|
| `--width-sidebar` | 280px (collapsed: 64px) |
| `--width-sidebar-wide` | 320px |
| `--width-modal-sm/md/lg` | 400 / 560 / 720px |
| `--width-dropdown / -lg` | 240 / 320px |
| `--width-toast` | 360px |
| `--width-search-desktop` | 480px |

### Icon Sizes

| Token | Value |
|---|---|
| `--icon-xs` | 12px |
| `--icon-sm` | 16px |
| `--icon-md` | 20px |
| `--icon-lg` | 24px |
| `--icon-xl` | 32px |
| `--icon-2xl` | 48px |

Icon rules: `currentColor` always. Buttons: sm=16px, md/lg=20px. Gap: sm=6px, md=8px. Standalone icon buttons: 36/40/44px container. Must have `aria-label`.

## 9. State System

### Interactive States

| State | Visual | Timing |
|---|---|---|
| Default | Base | — |
| Hover | Bg ±1 step, subtle shadow | 100ms |
| Active | Bg ±2 steps, `scale(0.98)` | 100ms |
| Focus | `--ring-offset` | Immediate |
| Disabled | 40% opacity, `not-allowed` | — |
| Loading | Spinner/skeleton, disabled | — |

### Data States

| State | Display |
|---|---|
| Empty | Icon + message + optional action |
| Loading | Skeleton matching content dims |
| Error | Message + retry |
| Partial | Content + remaining indicator |
| Stale | Outdated indicator + refresh |

### Button State Matrix

| State | Primary | Secondary | Ghost | Danger |
|---|---|---|---|---|
| Default | Blue bg, white | White bg, border, dark text | Transparent, dark | Red bg, white |
| Hover | Darker blue | Gray-50 | Gray-50 | Darker red |
| Active | Darkest blue | Gray-100 | Gray-100 | Darkest red |
| Focus | + Ring | + Ring | + Ring | + Ring |
| Disabled | 40% opacity | 40% opacity | 40% opacity | 40% opacity |
| Loading | Spinner | Spinner | Spinner | Spinner |

## 10. Token Naming

**Pattern:** `--{category}-{element}-{modifier}-{state}`

- Category first: `color-`, `space-`, `font-`, `radius-`, `shadow-`, `z-`
- Full words, hyphens (`text-primary` not `textPrimary`)
- T-shirt sizes: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`
- No color names in semantic tokens (`color-brand` not `color-blue`)
- Cricket tokens namespaced: `color-orange-cap`, `color-live`, `color-result-win`
