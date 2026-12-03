# Design System (Phase 1a)

> shadcn/ui foundation bridged to ZiaeXpress design tokens. Uploaded designs override anything here; when they do, update this file. WCAG AA contrast enforced (>= 4.5:1).

## Principles
Professional, trustworthy, clean, mobile-first (most Tanzanian traffic is on phones), consistent across customer, seller, and admin. Structure comes from spacing, typography, borders, and neutral surfaces, not colour. Orange is an accent.

## Colour tokens & Token Architecture
All visual styling lives in `src/styles/tokens.css` and `src/styles/shadcn-bridge.css` and is wired into Tailwind via `@theme`.
- **Primitive tokens:** Raw design values (brand colors, neutral scale, orange support, status colors, spacing scale, radius, shadows).
- **Semantic tokens:** Purpose-driven tokens (`--color-bg-page`, `--color-text-primary`, `--color-action-primary`, `--color-border-default`, etc.) used by components. Components **never** reference primitives directly.
- **Enforcement:** `scripts/check-tokens.mjs` (run via `pnpm check:tokens`) scans `src/` to prevent hardcoded hex colors or arbitrary values.

## UI Foundation & shadcn/ui Bridge
shadcn/ui (Radix primitives + Tailwind v4) serves as the interactive component base, installed in `src/components/ui/` and ours to edit.
- **Token Bridge (`src/styles/shadcn-bridge.css`):** Maps shadcn CSS variables (`--background`, `--foreground`, `--primary`, `--ring`, etc.) to semantic tokens using `var(--...)` references only.
- **Light Theme Only:** Dark mode variables are omitted for Phase 1a.
- **Import Boundaries:** Radix primitives and `lucide-react` icons are restricted via ESLint `no-restricted-imports` to `src/components/ui/**` and `src/components/icons/**`.

## Components (Phase 1a)
- **Button:** Variants (`primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`), sizes (`sm`, `md`, `lg`, `icon`), loading state with spinner and `aria-busy`, `asChild` support, visible focus ring, and minimum touch target (`--size-touch-min` = 44px).
- **Input:** Default, hover, focus, disabled, error (`aria-invalid`), description and error `aria-describedby` support.
- **Label:** Standard association with inputs via `@radix-ui/react-label`.
