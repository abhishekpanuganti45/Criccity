# CricCity Design System — v1.0

Permanent source of truth for all design decisions. These are specifications, not suggestions.

## Documents

| Document | Scope |
|---|---|
| [CRICCITY_DESIGN_BIBLE.md](./CRICCITY_DESIGN_BIBLE.md) | Philosophy, principles, layout, typography, spacing, color, shadows, motion, responsive, accessibility, performance, SEO, data display, future architecture |
| [CRICCITY_BRAND_GUIDELINES.md](./CRICCITY_BRAND_GUIDELINES.md) | Brand identity, color application rules, logo, tone of voice, visual language, imagery, iconography, anti-patterns |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | All token definitions (CSS custom properties) for colors, typography, spacing, radius, shadows, motion, breakpoints, z-index, icons, grids, component sizing, states |
| [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) | Component architecture, specs for all navigation, layout, content, data, form, feedback, overlay, cricket-specific, and advertising components |

## Usage

- **New page →** Design Bible (layout) → Design System (tokens) → Component Guidelines (components)
- **New component →** Check Component Guidelines first; add spec before implementation
- **Color decision →** Brand Guidelines (rules) → Design System (token values)
- **Font size →** Design System typography scale only; never invent sizes

## Principles (priority order)

1. Clarity over decoration
2. Consistency over creativity
3. Whitespace over clutter
4. Hierarchy over complexity
5. Performance over animations
6. Accessibility over trends
7. Scalability over shortcuts
8. Reusable over custom
9. Data-first design
10. Content-first layouts

## Scope

Web (Next.js), PWA, future native (Android/iOS/Desktop), 320px–2560px, light/dark themes, all cricket formats/leagues/tournaments.

## Quality Target

Match the precision of Apple, Sofascore, Flashscore, Linear, Stripe, GitHub, Notion — in spacing, typography, component consistency, and visual hierarchy.
