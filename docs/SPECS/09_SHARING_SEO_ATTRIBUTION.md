# SPEC 09 — Sharing, SEO, and Attribution
**Status:** DRAFT · **Phase:** 5, 10 · **Blocked by:** Q-016

## Requirements
- R-01 [AGREED] Stable, human-readable public URLs: products `/p/{slug}`, stores `/store/{slug}`, categories `/category/{slug}`, collections `/collection/{slug}`, home `/`.
- R-02 [PROPOSED] Share actions: copy link, native share sheet (Web Share API), WhatsApp, Facebook, Telegram, X.
- R-03 [PROPOSED] Open Graph and Twitter Card metadata on all public pages (title, description, image 1200×630, canonical URL). Product image derivatives generated through Cloudinary transformations.
- R-04 [PROPOSED] Server-rendered public pages, canonical tags, `sitemap.xml`, `robots.txt`, JSON-LD (`Product`, `Offer` with TZS, `Organization`/`Store`).
- R-05 [PROPOSED] Unpublished, removed, or suspended content returns 404/410 and is excluded from sitemaps; slug changes issue 301 redirects.
- R-06 [PROPOSED] Pages work and preview correctly without JavaScript.
- R-07 [PROPOSED] Attribution: share links may carry `?ref=` (opaque code). Record a visit and, if an order follows within a window, the order's source. No personal data in the code; honour consent (Spec 13).
- R-08 [PROPOSED] Order and checkout pages are `noindex`.

## Acceptance criteria
- [ ] Pasting a product link in WhatsApp shows image, title, price.
- [ ] Draft products are not discoverable by URL guessing or sitemap.
- [ ] Lighthouse SEO and performance budgets defined in Architecture 07 are met on mobile.
