# ZiaXpress — START HERE (session bootstrap)

> Attach THIS file at the start of every Claude chat. It is the compressed state of the project. Last updated: 2026-12-02 (Session 3).

## One-paragraph summary
ZiaXpress is a multi-vendor marketplace for Tanzania. One account per person; after email verification anyone can start selling (store + draft products); an admin manually verifies sellers before publishing and orders. Three surfaces in one Next.js app: public/customer, shared account+seller dashboard, separate admin panel. Stack: Next.js (App Router) + TypeScript strict + Supabase (Postgres/Auth/RLS, **Frankfurt**) + Cloudinary + Resend + Vercel (`fra1`). MVP payments are manual mobile-money, verified by the seller; the buyer attaches payment info as a reference. Delivery is seller-managed (seller-defined options by region/city, buyer chooses and pays). Brand: orange + white; UI mostly white/milk/charcoal with orange accent.

## Working model
Founder supplies designs and decisions. Claude is co-founder/engineer: discusses, records decisions, writes coding-agent prompts from designs + specs. Coding agent implements and reports honestly. Claude cannot write to project files: founder uploads updated docs after each session.

## Current state
- Repo: not yet created. Phase: **Foundations** (🟨). Next: Phase 0.
- AGREED: D-001..D-028 (`CONTEXT/05_DECISIONS.md`). Highlights: one seller per checkout; one store per seller; separate order/payment state machines; integer TZS; outbox email; signed Cloudinary uploads; RLS on every table; EN+SW from day one; Frankfurt region; verification by email + manual human review with no documents collected; seller-managed delivery options.
- PROPOSED (awaiting confirmation): P-101 private Supabase Storage for payment evidence; P-102 stock reservation; P-103 24h order expiry; P-104 route layout; P-105 job mechanism; P-106 shadcn/ui base; P-107 new-seller trust safeguards; P-108 region/district reference data.
- Specs 01–13 are DRAFT (none approved). Specs 02 and 05 were updated in Session 3.
- Open questions: Q-021 default language/URL style and Q-022 repo name (needed for Phase 0); Q-019 delivery granularity and Q-020 required payment proof (needed for Phases 6–7); the rest in `CONTEXT/06_OPEN_QUESTIONS.md`.

## Hard rules (always)
Server + RLS authorization, never UI-only · never trust client price/role/seller/payment status/delivery fee · payment is never confirmed from customer input · one seller per checkout · seller isolation · integer TZS + order-item and delivery snapshots · secrets server-only · no migrations before the spec is APPROVED · never invent rules from OPEN items · agents never claim unverified success · UI imports only from our `components/ui` layer.

## Where things are
`AGENTS.md` agent rules · `CONTEXT/` why and what · `SPECS/` behaviour (00 index has status) · `ARCHITECTURE/` how · `PROCESS/` roadmap, templates, DoD, session log · `DESIGN/` design system and protocol.

## Immediate next steps
1. Founder answers Q-021, Q-022 and confirms P-106 (shadcn/ui).
2. Claude writes the Phase 0 prompt (repo bootstrap) and the Phase 2 database/RLS prompt (no designs needed).
3. Founder uploads design system + auth screens → Claude runs the design-to-prompt protocol.
