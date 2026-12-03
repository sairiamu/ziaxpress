# Design System & Token Architecture (Phase 1b)

> Design-derived palette, light/dark themes, core components, and accessibility contrast standards for ZiaXpress. WCAG AA contrast enforced (>= 4.5:1 for text/UI, >= 3.0:1 for borders/focus rings).

## Principles
Professional, trustworthy, clean, mobile-first (optimized for Tanzanian mobile users), consistent across customer, seller, and admin surfaces. Structure is conveyed through spacing, typography, borders, and neutral surfaces rather than heavy colour. Orange is an accent. Skuemorphic touches (subtle soft shadows and raised/inset elevations) enhance tactile feedback while keeping low-end mobile devices smooth.
- **Hard Rule:** UI uses design tokens only; no black or near-black borders, outlines, or dividers; no default Tailwind palette colours.
- **Root Cause & Fix:** Tailwind v4 defaults uncolored borders to `currentColor` and exposes the default Tailwind palette. Fixed via `--color-*: initial;` theme lock in `@theme`, base layer border/outline defaults to `--color-border-subtle` and `--color-focus-ring`, and automated contrast/luminance tests enforcing luminance >= 0.12 and non-black values on all border tokens.

## Colour Tokens & Theme Model
All visual styling lives in `src/styles/tokens.css` and `src/styles/shadcn-bridge.css` and is wired into Tailwind v4 via `@theme`.
- **Light theme (`:root`):** Default theme with `#E6E6E6` page background and `#FFFFFF` panels.
- **Dark theme (`[data-theme="dark"]`):** Deep charcoal and gray surfaces (`#4D4D4D` page, `#333333` panels).
- **Theme mechanism:** Stored in `localStorage` (`zx-theme`), applied via a blocking inline script in `<head>` before first paint to prevent flash of unstyled content, supporting `light`, `dark`, and `system`.

## Semantic Token Table (Light | Dark)

| Semantic Token | Light Value | Dark Value | Purpose |
|----------------|-------------|------------|---------|
| `--color-bg-page` | `#E6E6E6` | `#4D4D4D` | Page background |
| `--color-bg-panel` | `#FFFFFF` | `#333333` | Large containers, dashboard panels |
| `--color-bg-raised` | `#FFFFFF` | `#666666` | Stat cards, table containers |
| `--color-bg-steel` | `#BDCCD4` | `#BDCCD4` | Storefront cards, sidebar frame |
| `--color-bg-steel-soft` | `#D7DFE3` | `#D7DFE3` | Secondary steel surface |
| `--color-bg-input` | `#FFFFFF` | `#4D4D4D` | Form inputs |
| `--color-text-primary` | `#242424` | `#F2F5F7` | Primary headings and body text |
| `--color-text-muted` | `#666666` | `#CCCCCC` | Secondary helper text (skipped on steel) |
| `--color-text-on-steel` | `#333333` | `#333333` | Text on steel surfaces (guarantees >= 4.5:1) |
| `--color-border-strong` | `#767676` | `#A3A3A3` | Form controls and interactive borders (>= 3:1 contrast) |
| `--color-action-primary` | `#F7931E` | `#F7931E` | Brand orange buttons/actions |
| `--color-link` | `#8F4A00` | `#FFB04D` | Interactive links |
| `--color-focus-ring` | `#1D4ED8` | `#8FAEFF` | Keyboard focus ring |

## Elevation & Shadow Recipes (Low-End Mobile Optimized)
- **Raised:** `1px solid var(--color-border-raised) + 0 1px 2px and 0 6px 14px soft shadows`
- **Raised Hover:** Slightly larger shadow spread (`0 2px 4px` and `0 8px 18px`)
- **Inset:** `inset 0 1px 3px` with `border-strong`
- **Pressed:** `inset 0 2px 4px`

## Component Inventory & Wireframe Mapping
- **Button:** Primary (orange with charcoal text), secondary (steel), outline, ghost, destructive, link. Supports rounded or pill shapes, loading states, and minimum 44px touch targets.
- **Input & Label:** Raised-inset look (`elevation-inset`, `border-strong`), aria-describedby wiring, error states.
- **Chip:** Filter chips (filled or outline), support for selection, removable state, and icons.
- **Badge:** Status badges mapped exhaustively from domain status constants (`ORDER_STATUS`, `PAYMENT_STATUS`, etc.) to token-based success, warning, danger, info, and neutral variants.
- **Card:** Panel, raised, and storefront steel variants with interactive hover/focus states.
- **Tabs:** Text tabs with orange active underline, optional count badge, and horizontal scroll-snap on narrow viewports.
- **Skeleton & Separator:** Token-styled loading placeholders and dividers.

## Dev Showcase Page
Located at `/sw/dev/ui` and `/en/dev/ui`. Automatically returns `404` in production environments and excluded from search indexing (`robots: noindex`). Exempt from i18n strict rules.
