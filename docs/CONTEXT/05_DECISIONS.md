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

### 2026-12-03 — Session 5 (designs)
- D-036 AGREED: palette taken from the uploaded designs: orange #F7931E; neutrals #333333/#4D4D4D/#666666/#999999/#CCCCCC/#E6E6E6; steel-blue #BDCCD4 and #D7DFE3; focus blue. Warm "milk" retired. Orange fills always carry charcoal text.
- D-037 AGREED: light and dark themes via semantic tokens; light is the default; theme choice stored per device.
- D-038 AGREED: "slightly skeuomorphic" elevation = light border + soft shadow (raised), inner shadow (inset), pressed state; cheap box-shadow only.
- D-039 AGREED: Inter, self-hosted via next/font, system fallback.
- D-040 AGREED: product page shows contact channels WhatsApp, Call, SMS (circle buttons, shown only if the seller set the number) and an "Order now" primary button. Payment box shows accepted payment TYPES only, never numbers; Delivery box shows coverage/fee summary.
- D-041 AGREED: Image 2 is the marketplace landing page; search covers shops and products (results with Products and Shops tabs). Bottom block = footer.
- D-042 AGREED: seller nav = Dashboard, Products, Orders, Shipping, Payments (payment instructions + verification queue), Settings. "Customers" deferred.
- D-043 AGREED: order lists show two badges (fulfilment + payment). Tabs: All, Needs verification, Awaiting payment, In progress, Delivered, Cancelled/Expired; "Needs attention" for rejected/exception cases.
- D-044 AGREED: product tabs start as All, Drafts, Empty (out of stock), Expired. "Dead" (long unsold) comes later.
- D-045 AGREED: listings expire. Public visibility = published AND (expires_at is null OR expires_at is in the future), derived at query time (P-109); a seller can renew.
- Q-024 OPEN: default listing duration and renewal rules (proposal: 90 days, one-click renew, reminder email 7 days before).
- Q-025 PROPOSED: store contact fields call_phone and whatsapp_phone (both optional; SMS uses call_phone).
- Staging: Phase 1b = tokens v2 + core components + dev showcase; Phase 1c = shells and ProductCard.

- D-046 AGREED: listings last 90 days; reminder email 7 days before expiry (via the outbox, Phase 8) linking to an authenticated Renew page with a single Renew button (no state change on GET). Renewal sets expires_at = now + 90 days. Resolves Q-024.
- D-047 AGREED: no black or near-black borders, outlines, or dividers anywhere. Borders use border tokens only. Default Tailwind palette disabled so default colour utilities cannot be used.
- D-048 AGREED: UI-first staging with fixtures. 1c = shells + composite components; 1d = storefront screens; 1e = seller dashboard screens. Fixtures live only under src/dev and dev routes; real data arrives in later phases.
- D-049 AGREED: styled native <select> (NativeSelect), not a Radix Select, for low-end phones.
- D-050 AGREED: route layout P-104 adopted: public /, buyer /account/**, seller tools /account/store/**, admin /admin/**.
- D-051 AGREED: products have an optional `brand` attribute (the "Brand" filter in the designs). Filter options come from existing brand values.
- D-052 AGREED: product page has "Order now" (primary) and "Add to cart" (secondary); Order now = add to cart then go to checkout (Phase 6). Share = native share sheet or copy link now; WhatsApp/Facebook/Telegram/X targets arrive in Phase 5.
- D-053 AGREED: search and filters live in URL parameters (q, place, min, max, category, brand, sort, tab, page): shareable, server-renderable, works without JavaScript.
- D-054 AGREED: page-level view components take typed view models and are fed by fixtures in dev pages now and by real data in later phases.
- D-055 AGREED: text-muted is never used on steel or on dark raised surfaces; there, use text-on-steel or text-primary. Solid status badges use white text.
- D-056 AGREED: theme toggle lives in footer and account menu, not in the header.
- Review of 1b and 1c: not accepted; correction prompt (Part A) issued together with Phase 1d storefront screens (Part B).

### 2026-12-04 — Auth design session
- P-113 resolved: auth emails use Supabase custom SMTP on Resend (host smtp.resend.com, port 465, user "resend", password = Resend API key held in the Supabase dashboard only). One bilingual template. A Send Email auth hook is deferred until per-language emails are needed.
- Interpretation to confirm: P-110, P-111, P-112 (min password 8, confirm email on) and P-114 (seller phone collected in the seller application step, Phase 3) proceed as proposed.
- Seller auth screens are built from standard shadcn components (no uploaded designs).
- Prompts 1-3 (auth foundation, seller registration/verify/login, password reset) issued. Phase 2 starts.

- 2026-12-05: Root cause of seller_setup_failed: migration 0001 left service_role without INSERT/UPDATE on seller_profiles. Fixed live by manual grants (service_role only) plus profile backfill; migration 0002 mirrors it. Lesson: privilege tests (pgTAP) and the live RLS script (Prompt 5) must run before auth is declared done.
