# SPEC 04 — Catalogue and Inventory
**Status:** DRAFT · **Phase:** 1d–5 · **Blocked by:** Q-002, Q-006

## Requirements
- R-01 [AGREED] Category tree is platform-managed (admin) and data-driven; launch categories are data, not code (Q-002).
- R-02 [PROPOSED] Category depth up to 3 levels; each product has one primary category.
- R-03 [AGREED, D-051] Product: title, slug, description, category, optional brand, images (ordered, min 1 to publish), status, base price, optional compare-at price, optional attributes.
- R-04 [PROPOSED] Variants: a product has ≥1 variant (a simple product has one default variant). Options (e.g. size, colour) combine into variants, each with its own SKU (optional), price override, stock quantity.
- R-05 [AGREED, D-015] Prices are integer TZS (`bigint`). Server recomputes prices at checkout; client prices are ignored.
- R-06 [PROPOSED] Product statuses: `draft`, `published`, `unpublished`, `removed` (admin takedown). Only approved sellers can publish.
- R-07 [PROPOSED] Product slug unique per marketplace (`/p/{slug}`); append short suffix on collision. Stable after publishing.
- R-08 [PROPOSED, P-102] Inventory: `stock_quantity` per variant. Stock is **reserved** when an order is placed and released on cancel/expiry; committed on payment confirmation. Never goes below zero (DB constraint).
- R-09 [PROPOSED] Out-of-stock variants are shown as unavailable; products with no purchasable variant show "sold out".
- R-10 [PROPOSED] Edits to a product never alter existing orders (order items are snapshots).
- R-11 [AGREED, D-053] Search: faceted search supporting Place, Price range, Category, and Brand, encoded in URL parameters (`q`, `place`, `min`, `max`, `category`, `brand`, `sort`, `tab`, `page`).
- R-12 [OPEN] Moderation/takedown rules and prohibited items list (Q-006).
- R-13 [AGREED, D-046] Listing expiry: `expires_at` per published product; default duration 90 days; public visibility = `status = published` AND (`expires_at` is null OR `expires_at > now()`), derived at query time, no job required for visibility; seller can renew (`expires_at = now + 90 days`); expired products are excluded from public pages, search, sitemap, and cart; existing orders are unaffected; reminder 7 days before expiry; the product list tab "Expired" shows them; "Dead" (long unsold) is deferred.

## Concurrency
Stock reservation must be atomic (single SQL function with row lock or conditional update). Two simultaneous buyers of the last unit: exactly one succeeds.

## Acceptance criteria
- [ ] Concurrency test: parallel checkouts cannot oversell.
- [ ] Unpublished/removed products return 404 publicly and cannot be added to cart.
- [ ] Seller cannot edit another seller's product (RLS test).
- [ ] Product edit after purchase leaves order item unchanged.
