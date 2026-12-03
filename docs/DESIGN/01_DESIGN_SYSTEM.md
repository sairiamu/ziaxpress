# Design System & Token Architecture (Phase 1d)

> Design-derived palette, light/dark themes, core components, storefront composites, and accessibility contrast standards for ZiaXpress. WCAG AA contrast enforced (>= 4.5:1 for text/UI, >= 3.0:1 for borders/focus rings).

## Principles
Professional, trustworthy, clean, mobile-first (optimized for Tanzanian mobile users), consistent across customer, seller, and admin surfaces. Structure is conveyed through spacing, typography, borders, and neutral surfaces rather than heavy colour. Orange is an accent. Skuemorphic touches (subtle soft shadows and raised/inset elevations) enhance tactile feedback while keeping low-end mobile devices smooth.
- **Hard Rule:** UI uses design tokens only; no black or near-black borders, outlines, or dividers; no default Tailwind palette colours.
- **Muted Text Rule (D-055):** Muted text (`--color-text-muted`) is never placed on `bg-steel`/`bg-steel-soft` or on dark `bg-raised`; those surfaces use `text-on-steel` / `text-primary`.

## Colour Tokens & Theme Model
All visual styling lives in `src/styles/tokens.css` and `src/styles/shadcn-bridge.css` and is wired into Tailwind v4 via `@theme`.
- **Light theme (`:root`):** Default theme with `#E6E6E6` page background and `#FFFFFF` panels.
- **Dark theme (`[data-theme="dark"]`):** Deep charcoal and gray surfaces (`#4D4D4D` page, `#333333` panels).

## Semantic Token Table (Light | Dark)

| Semantic Token | Light Value | Dark Value | Purpose |
|----------------|-------------|------------|---------|
| `--color-bg-page` | `#E6E6E6` | `#4D4D4D` | Page background |
| `--color-bg-panel` | `#FFFFFF` | `#333333` | Large containers, dashboard panels |
| `--color-bg-raised` | `#FFFFFF` | `#666666` | Stat cards, table containers |
| `--color-bg-steel` | `#BDCCD4` | `#BDCCD4` | Storefront cards, sidebar frame |
| `--color-bg-steel-soft` | `#D7DFE3` | `#D7DFE3` | Secondary steel surface |
| `--color-bg-storefront-card` | `#BDCCD4` | `#BDCCD4` | Product and Store cards |
| `--color-bg-input` | `#FFFFFF` | `#4D4D4D` | Form inputs |
| `--color-text-primary` | `#242424` | `#F2F5F7` | Primary headings and body text |
| `--color-text-muted` | `#666666` | `#CCCCCC` | Secondary helper text (never on steel/dark raised) |
| `--color-text-on-steel` | `#333333` | `#333333` | Text on steel surfaces (guarantees >= 4.5:1) |
| `--color-count-bg` / `fg` | `#242424` / `#fff` | `#f2f5f7` / `#242424` | Cart / count badges |
| `--color-border-strong` | `#767676` | `#CCCCCC` | Form controls and interactive borders (>= 3:1 contrast) |
| `--color-action-primary` | `#F7931E` | `#F7931E` | Brand orange buttons/actions |
| `--color-link` | `#8F4A00` | `#FFB04D` | Interactive links |
| `--color-focus-ring` | `#1D4ED8` | `#8FAEFF` | Keyboard focus ring |

## Storefront Component Mapping (Phase 1d)
- **FilterChips & CategoryPanel:** Faceted filtering (place, price, category, brand) supporting responsive Popover / bottom Sheet and desktop sidebar.
- **HeroCarousel & ProductGallery:** Scroll-snap featured carousel and interactive multi-image product gallery.
- **OptionPicker & QuantityStepper:** Variant option selector with stock availability check and accessible quantity stepper.
- **ContactChannels & ShareButton:** 44px circular WhatsApp, Call, SMS action buttons and native share/copy utility.
- **PaymentBox & DeliveryBox:** Accepted payment type badges and native `<details>` delivery coverage disclosure.
- **StickyOrderBar & StoreHeader:** Mobile sticky purchase bar and store header with scoped search and contact channels.
