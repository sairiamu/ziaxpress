# Decision Log

Append-only. Never silently edit an agreed decision; add a new entry that supersedes it.

## AGREED
| ID | Date | Decision |
|---|---|---|
| D-001 | 2026-12-02 | Start a fresh repository. Old repo abandoned, not audited. |
| D-002 | 2026-12-02 | Hybrid multi-vendor marketplace launching in Tanzania. |
| D-003 | 2026-12-02 | Individual sellers only at launch. |
| D-004 | 2026-12-02 | One account per person; seller capabilities expand the same account. |
| D-005 | 2026-12-02 | Two dashboards: shared customer/seller dashboard + separate admin panel, one Next.js app. |
| D-006 | 2026-12-02 | Stack: Next.js full-stack, TypeScript, Supabase, Cloudinary, Resend, Vercel. |
| D-007 | 2026-12-02 | One seller per checkout in the MVP. |
| D-008 | 2026-12-02 | MVP payments are manual mobile-money, validated by the seller. |
| D-009 | 2026-12-02 | Brand orange + white; UI mostly white/milk/charcoal; orange as accent. |
| D-010 | 2026-12-02 | Founder supplies designs; Claude converts them to coding-agent prompts. |
| D-011 | 2026-12-02 | Resend for transactional email. |
| D-012 | 2026-12-02 | Modular monolith; no microservices. |
| D-013 | 2026-12-02 | Sellers may create a store and draft products immediately; publishing and receiving orders require admin approval. |
| D-014 | 2026-12-02 | Order status and payment status are separate state machines. |
| D-015 | 2026-12-02 | Money stored as integer TZS; order items snapshot purchase-time data. |
| D-016 | 2026-12-02 | Email sent via a server-side outbox with retries, never inline. |
| D-017 | 2026-12-02 | Verify Resend domain (SPF/DKIM) early. |
| D-018 | 2026-12-02 | "Chat with seller on WhatsApp" button with prefilled order message. |
| D-019 | 2026-12-02 | Cloudinary uploads are signed server-side with size/type limits. |
| D-020 | 2026-12-02 | RLS on every table from migration #1; service-role key server-only. |
| D-021 | 2026-12-02 | i18n from day one: English + Swahili. |
| D-022 | 2026-12-02 | Admin panel is a separate route group/layout with its own authorization checks. |
| D-023 | 2026-12-02 | Foundation docs (CONTEXT, SPECS, ARCHITECTURE, PROCESS, DESIGN) are maintained as design-independent project foundations. |
| D-024 | 2026-12-02 | Supabase region: Central EU (Frankfurt, eu-central-1). Vercel function region set to Frankfurt (fra1) to co-locate. Resolves Q-001. |
| D-025 | 2026-12-02 | One store per seller in the MVP. Schema must not make multiple stores impossible later. Resolves Q-005. |
| D-026 | 2026-12-02 | Customer attaches payment information at checkout as a reference for the seller; it is never automatic proof. Seller verifies manually. |
| D-027 | 2026-12-02 | Delivery is seller-managed: the seller defines their own delivery options (coverage by region/city, price); the buyer sees eligible options and chooses and pays for delivery with the order. Platform does not run couriers. |
| D-028 | 2026-12-02 | Seller verification (MVP): email verification after registration, then the seller can start building their store and listing products (drafts; D-013 still applies to publishing). Admin performs manual human verification. No TIN, bank statements, or ID documents are collected in the MVP. |

## PROPOSED (awaiting founder confirmation)
| ID | Proposal |
|---|---|
| P-101 | Seller verification documents and payment evidence stored in private Supabase Storage (not Cloudinary), accessed by short-lived signed URLs. |
| P-102 | Stock is reserved when an order is placed and released on cancel/expiry. |
| P-103 | Unpaid orders expire after 24 hours (value configurable). |
| P-104 | Route layout: public `/`, account `/account/**`, seller tools `/account/store/**`, admin `/admin/**`. |
| P-105 | Background jobs (outbox, expiry) via Vercel Cron or Supabase pg_cron; decide at Phase 7/8 based on plan limits. |
| P-106 | UI foundation: shadcn/ui (Radix-based, code copied into the repo) themed with our tokens, wrapped in `components/ui`; custom components only for ZiaXpress-specific composites. |
| P-107 | Trust safeguards for new sellers given no documents are collected: phone number confirmed by admin call/WhatsApp, optional social link, reviewer checklist with notes, "Report seller" button, fast suspend, and a new-seller cap (limit on order count/value until a few completed orders). Exact numbers OPEN. |
| P-108 | Delivery coverage uses a seeded reference table of Tanzanian regions and districts, verified by the founder. Granularity (region only vs district/city) is Q-019. |

## Session blocks
### 2026-12-02 — Sessions 1–2
- Decided: D-001..D-022 (proposals P-001..P-011 confirmed). Founder chose to build full project foundations (D-023).
- Region: Supabase has no Tanzania region; region selection is OPEN (Q-001).
- Produced: foundation doc set.
- Next: resolve open questions needed by Phase 0–2, approve specs, upload first designs.

### 2026-12-02 — Session 3
- Decided: D-024 (Frankfurt), D-025 (one store/seller), D-026 (payment info as reference), D-027 (seller-managed delivery options), D-028 (verification model, no documents).
- Proposed: P-106 shadcn/ui, P-107 new-seller safeguards, P-108 location reference data.
- Specs changed: 02 (rewritten, no documents), 03, 05 (delivery options), 07 (payment info clarification), data model, architecture region.
- Open: Q-019..Q-022 added; see open questions file.

### 2026-12-03 — Session 4
- D-029 AGREED: repository is https://github.com/sairiamu/ziaxpress.git (resolves Q-022).
- D-030 AGREED (interpretation to confirm): default locale is Swahili; URLs are always locale-prefixed `/sw/...` and `/en/...` (resolves Q-021).
- D-031 AGREED: sellers provide payment instructions as a phone number for mobile money (e.g. M-Pesa) and an account number for card/bank payments. Manual payments therefore cover mobile money and bank/account transfers (amends scope of D-008). Resolves part of Q-007.
- Phase 0: agent reported completion; review found gaps (constants, app shell, CI, build, evidence). Delta prompt issued. Phase 0 remains 🟨.
- Still open: Q-020 (required buyer proof), P-106 (shadcn/ui), P-107 (new-seller safeguards).

- D-030 CONFIRMED: Swahili default; URLs always locale-prefixed (/sw, /en).
- D-031 CONFIRMED: sellers give a mobile-money phone number and a bank/card account number; buyer pays manually (no online card checkout in MVP).
- D-032 AGREED: next-intl approved for i18n.
- Phase 0 review: functionally complete; close-out prompt issued (branch rename to main, push, measured contrast test, evidence). Phase 0b (i18n) prompt issued. Phase 0 stays 🟨 until evidence is reviewed.


- D-033 AGREED (interpretation to confirm): buyer payment submission requires payer phone, network, transaction reference AND a screenshot. Implemented as one configuration constant so it can be relaxed later. Resolves Q-020. Update SPEC 07 accordingly.
- D-034 AGREED: shadcn/ui is the UI base (resolves P-106). Source lives in src/components/ui and is ours to edit; third-party primitives are imported only there.
- D-035 AGREED: new-seller trust safeguards (resolves P-107): admin phone check, report-seller button, fast suspend, new-seller order cap. Exact cap numbers remain OPEN (Q-023).
- Phase 0 and 0b: implemented; evidence incomplete; housekeeping prompt issued. Status 🟨 until evidence is reviewed.
