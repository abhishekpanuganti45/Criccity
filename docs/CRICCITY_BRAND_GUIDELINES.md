# CricCity Brand Guidelines

## 1. Brand Identity

- **Promise:** Every piece of cricket data, presented instantly, clearly, and beautifully.
- **Position:** Data density of Cricinfo + Speed of Flashscore + Visual quality of Sofascore + Editorial quality of The Athletic + Polish of Linear.
- **Not:** A gaming platform, betting site, or entertainment-first product.

| Value | Meaning |
|---|---|
| Precision | Every data point accurate, every pixel intentional |
| Speed | Information arrives instantly |
| Clarity | Complex data made immediately understandable |
| Trust | Consistently correct and professional |
| Respect | Users' time, attention, and intelligence respected |

## 2. Brand Personality

**Speaks like:** Knowledgeable cricket analyst at a premium broadcaster — confident, precise, authoritative, approachable, factual.

**Does NOT speak like:** Betting platform, gaming app, influencer, tabloid, casino.

| Trait | Expression |
|---|---|
| Professional | Clean layouts, restrained color, precise typography |
| Knowledgeable | Deep data surfaces, contextual statistics |
| Fast | Instant loads, real-time updates, minimal friction |
| Modern | Mobile-first, dark mode, contemporary design |
| Trustworthy | Consistent UI, accurate data, no clickbait |

## 3. Color System

> Token values and CSS custom properties → [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md#2-color-tokens)

### Primary Brand Color

`#2563EB` — CricCity Blue. Used for primary actions, active states, links, focus indicators. Chosen for trust + technology + sports intersection; excellent contrast on both light and dark backgrounds.

### Cricket Colors (domain-locked)

| Color | Hex | Allowed Usage | Never Use For |
|---|---|---|---|
| Orange Cap | `#F97316` | Run-scorer leaderboards, batting achievement badges | Buttons, navigation, warnings |
| Purple Cap | `#8B5CF6` | Wicket-taker leaderboards, bowling achievement badges | Buttons, navigation, links |
| Trophy Gold | `#D4AF37` | Champions, winners, trophies, awards ONLY | Buttons, navigation, backgrounds, text, borders |

**Gold Rule:** Only for things that have been won. Not qualifications, not stat leaders — only champions and awards.

### Semantic Colors

| Color | Hex | Usage |
|---|---|---|
| Success | `#22C55E` | Wins, positive outcomes, form W, economy under par |
| Danger | `#EF4444` | Wickets, losses, form L, errors, destructive actions |
| Warning | `#F59E0B` | Rain delays, DLS, schedule changes, draw/tie/NR |
| Info | `#2563EB` | Informational callouts (brand blue) |

### Neutral Palette

**Light:**

| Token | Hex | Usage |
|---|---|---|
| `neutral-50` | `#F8FAFC` | Secondary backgrounds, alternating rows |
| `neutral-100` | `#F1F5F9` | Hover states, input backgrounds |
| `neutral-200` | `#E2E8F0` | Borders, dividers |
| `neutral-300` | `#CBD5E1` | Disabled borders |
| `neutral-400` | `#94A3B8` | Muted/placeholder/disabled text |
| `neutral-500` | `#64748B` | Secondary text, captions |
| `neutral-600` | `#475569` | Body text (secondary) |
| `neutral-700` | `#334155` | Body text (primary) |
| `neutral-800` | `#1E293B` | Headings |
| `neutral-900` | `#0F172A` | Display text |
| `neutral-950` | `#020617` | Near-black |

**Dark:** Scale inverts — lower numbers = surfaces, higher = text.

| Token | Hex | Usage |
|---|---|---|
| `dark-bg` | `#0B1220` | Primary background |
| `dark-surface` | `#111827` | Card surfaces |
| `dark-elevated` | `#1E293B` | Modals, dropdowns |
| `dark-border` | `#334155` | Borders |
| `dark-text-primary` | `#F8FAFC` | Primary text |
| `dark-text-secondary` | `#CBD5E1` | Secondary text |
| `dark-text-muted` | `#94A3B8` | Muted text |

## 4. Color Application Rules

### Brand Blue Usage

| Context | Spec |
|---|---|
| Primary buttons | `#2563EB` bg, `#FFFFFF` text |
| Primary button hover | `#1D4ED8` bg |
| Primary button active | `#1E40AF` bg |
| Links | `#2563EB` default, `#1D4ED8` hover, underline on hover only |
| Active tab/nav | `#2563EB` text or 2px bottom border |
| Focus ring | `#2563EB`, 2px solid, 3px offset |
| Form controls (on) | `#2563EB` fill (toggle, checkbox, radio) |
| Progress/badge/chip | `#2563EB` bg, `#FFFFFF` text |

### Forbidden Combinations

| Combination | Reason |
|---|---|
| Orange + Purple adjacent | Visual confusion between cricket indicators |
| Gold on buttons | Gold reserved for champions/trophies only |
| Red for non-error/non-wicket | Red must mean failure or wicket |
| Green on large surfaces | Green is for data indicators only |
| Blue on warning/error contexts | Blue is positive/neutral only |

### Dark Mode Adjustments

Brand blue `#2563EB` unchanged. Semantic colors shift for contrast:

| Color | Light | Dark |
|---|---|---|
| Success | `#22C55E` | `#4ADE80` |
| Danger | `#EF4444` | `#F87171` |
| Warning | `#F59E0B` | `#FBBF24` |

## 5. Logo

- **Construction:** "CRICCITY" wordmark, Inter Bold (700), uppercase, `letter-spacing: 0.05em`
- **Clear space:** Height of letter "C" on all sides
- **Minimum size:** 80px wide (screen), 20mm (print)

| Variant | Colors |
|---|---|
| Primary | `#111827` on `#FFFFFF` |
| Reversed | `#F8FAFC` on `#0B1220` |
| Brand | `#2563EB` on `#FFFFFF` |
| Monochrome | Single color (print, favicon) |

**Never:** Rotate, shadow, stretch, add effects, change colors outside variants, place on busy backgrounds without solid backing.

## 6. Tone of Voice

| Principle | Example |
|---|---|
| Be precise | "82 off 53 balls" not "amazing innings" |
| Be concise | "Rain delay. Resumes 14:30 IST." |
| Be factual | Present data, not opinions |
| Be consistent | Same terms everywhere |
| Be respectful | No clickbait, no sensationalism |

**Terminology:**

| Use | Avoid |
|---|---|
| Wicket | Scalp |
| Match | Game (formal) |
| Innings | Inning |
| Over | Ov. (body text) |
| Strike rate / Economy rate | SR / Econ (except tables) |

**Capitalization:** Sentence case everywhere (headings, nav, buttons, labels). Brand name always "CricCity".

## 7. Visual Language

1. **Clean surfaces** — No gradients, no textures
2. **Precise borders** — 1px solid, structural not decorative
3. **Restrained color** — Majority neutral; color only communicates meaning
4. **Dense but readable data** — Consistent spacing, aligned columns, typographic hierarchy
5. **Whitespace as structure** — Generous between groups, tight within

| Element | Premium | Non-Premium |
|---|---|---|
| Cards | 1px border, subtle shadow, generous padding | Heavy shadow, gradient, tight padding |
| Buttons | Solid fill, clear label, consistent size | Gradient, icon+label+badge, varying sizes |
| Tables | Aligned columns, alternating rows, clear headers | Colored rows, bold borders, icons everywhere |
| Data | Formatted numbers, aligned decimals, clear units | Raw numbers, misaligned, missing units |

## 8. Imagery

- High-quality action photography only; no stock watermarks, collages, or text overlays
- No color filters/tints; always use `<Image>` component; always meaningful `alt` text
- Cover: 16:9. Avatars: 1:1 circle. Team logos: 1:1 square with padding.

| Fallback | Display |
|---|---|
| Player avatar | Initials on `neutral-200` circle |
| Team logo | Abbreviation on `neutral-200` square |
| Cover image | `neutral-100` bg + category label |
| Venue photo | `neutral-100` bg + venue name |

## 9. Iconography

- Single library (Lucide recommended); sizes: 16px compact, 20px default, 24px prominent
- Always `currentColor`; always accessible labels
- Never without text in navigation (except mobile bottom bar with visible labels beneath)

| Icon | Meaning |
|---|---|
| Filled green circle | Live match |
| Outline circle | Upcoming |
| Filled neutral circle | Completed |
| Bat / Ball / Glove | Batting / Bowling / Keeping stats |
| Star / Trophy / Shield | MOTM / Champions / Team |

**Never:** Decorative icons, multiple icons per label, animated icons (except spinners), colored nav icons (except active state).

## 10. Anti-Patterns (Banned)

| Pattern | Reason |
|---|---|
| Glassmorphism | Poor readability, accessibility |
| Neon/glow effects | Gaming aesthetic |
| Heavy gradients | Reduce contrast, date poorly |
| Animated backgrounds | Distract, hurt performance |
| Auto-playing video | Interrupts flow, bandwidth |
| Skeleton > 300ms | Show spinner instead |
| Tooltips as primary info | Show important info inline |
| Carousels/sliders | Users miss content |
| Infinite scroll only | Can't bookmark/share position |
| Modal on page load | Respect user intent |
| Dark patterns | No tricks or manipulation |
| Multi-color themes | One brand color, discipline |
| Non-Inter fonts | Inter only, no exceptions |
| Background audio | Data platform, not game |
