# Design System (starter)

> Starting values only. Uploaded designs override anything here; when they do, update this file. Check WCAG contrast before finalising tokens.

## Principles
Professional, trustworthy, clean, mobile-first (most Tanzanian traffic is on phones), consistent across customer, seller, and admin. Structure comes from spacing, typography, borders, and neutral surfaces, not colour. Orange is an accent.

## Colour tokens (starter)
| Token | Value | Use |
|---|---|---|
| `--color-charcoal` | `#242424` | Main text, strong surfaces, nav |
| `--color-white` | `#FFFFFF` | Cards, content surfaces |
| `--color-milk` | `#F5F2EC` | Page backgrounds, subtle separation |
| `--color-orange` | `#F47721` | Primary actions, selected states, key highlights |

Neutral scale (define from designs): charcoal → graphite → stone → mist → milk → white (6–8 steps for borders, muted text, hover surfaces). Semantic colours (to define): success, warning, danger, info, used for status badges.
**Contrast note:** white text on `#F47721` may fail AA at small sizes. Verify; use charcoal text or larger/bolder text on orange where needed.

## UI foundation [PROPOSED, P-106]
shadcn/ui (Radix primitives + Tailwind, source copied into the repo) as the base for interactive components, themed through our CSS variable tokens and re-exported from `components/ui`. Product code imports only from our `components/ui`, never directly from third-party primitives, so a component can be restyled or swapped in one place. Custom-build only ZiaXpress composites (product card, status badge, order timeline, payment-verification panel, delivery option picker).

## Typography, spacing, radius, elevation
Defined from the first uploaded designs (font family, scale, line heights, spacing scale, corner radius, shadows).

## Components (build order)
Button · Input/Select/Textarea · Form field with error · Card · Badge/status pill · Modal/Sheet · Toast · Tabs · Table (responsive) · Empty state · Skeleton · Pagination · Navigation shells (storefront, account, admin).

## Every component/screen defines
Default, hover, focus (visible), disabled, loading, error, empty; mobile and desktop behaviour; keyboard accessibility; EN/SW text-expansion tolerance.

## Status badge vocabulary
- Order fulfilment (proposed): placed, confirmed, preparing, dispatched, delivered, cancelled, expired
- Payment (proposed): awaiting_payment, submitted, confirmed, rejected, expired
- Seller application: draft, submitted, in_review, needs_info, approved, rejected, suspended
- Product: draft, published, unpublished, removed

## Token architecture
All visual styling (colors, spacing, radius, shadows, typography, motion, z-index) lives in a single source of truth at `src/styles/tokens.css` and is wired into Tailwind via `@theme`.
- **Primitive tokens:** Raw design values (brand colors, neutral scale, orange support, status colors, spacing scale, radius, shadows).
- **Semantic tokens:** Purpose-driven tokens (`--color-bg-page`, `--color-text-primary`, `--color-action-primary`, `--color-border-default`, etc.) used by components. Components **never** reference primitives directly.
- **Enforcement:** `scripts/check-tokens.mjs` (run via `pnpm check:tokens`) scans `src/` to prevent hardcoded hex colors, rgb/hsl/oklch functions, or arbitrary color/size values.
