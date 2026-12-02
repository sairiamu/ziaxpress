# Roadmap

Status: ⬜ not started · 🟨 in progress · ✅ done and verified · ⛔ blocked
Rule: ✅ only when the agent reported real test results AND the founder verified manually. No migrations for a phase until its spec is APPROVED.

| # | Phase | Key outputs | Needs from founder | Specs | Status |
|---|---|---|---|---|---|
| F | Foundations | CONTEXT, SPECS, ARCHITECTURE, PROCESS, DESIGN docs | Approve specs, answer open questions | all | 🟨 |
| 0 | Repo bootstrap | Next.js + TS strict, lint/format, env validation, CI, folder structure, Vercel + Supabase (staging+prod) projects, i18n routing decision | Repo name, default language and locale URL style (Q-021, Q-022). Region decided: Frankfurt | Arch 01, 07, Spec 11 | ⬜ |
| 1 | Design system | Tokens, Tailwind config, base components, nav shells | Design uploads; confirm P-106 (shadcn/ui) | DESIGN/01 | ⬜ |
| 2 | Auth and accounts | Supabase Auth (email+Google), profiles, platform_roles, RLS foundations, protected route groups | Auth designs | Spec 01, Arch 03 | ⬜ |
| 3 | Seller application + admin approval | Application, private documents, status page, review queue, audited decisions | Q-004, Q-012, designs | Spec 02, 10 | ⬜ |
| 4 | Store, catalogue, inventory | Store, products, variants, signed Cloudinary uploads, stock, draft/publish | Q-002, designs | Spec 03, 04, 12 | ⬜ |
| 5 | Public marketplace | Home, category, search, product, store pages, slugs, SEO/OG, share actions | Q-016, designs | Spec 09 | ⬜ |
| 6 | Cart and checkout | Cart, one-seller enforcement, delivery capture, server pricing, idempotent order placement | Q-019, designs | Spec 05 | ⬜ |
| 7 | Orders and manual payments | Order/payment state machines, submission, seller verification, audit, expiry job | Q-007, Q-010, Q-020 | Spec 06, 07 | ⬜ |
| 8 | Notifications | Resend domain, outbox, templates EN/SW, webhooks | Email copy, Q-014 | Spec 08 | ⬜ |
| 9 | Admin oversight | Orders/payments exceptions, user/seller mgmt, moderation, audit viewer | Q-006, Q-018, designs | Spec 10 | ⬜ |
| 10 | Analytics and attribution | Share/referral tracking, seller stats, reporting, consent | Q-015 | Spec 13, 09 | ⬜ |
| 11 | Hardening and launch | RLS review, test coverage, performance, backups, monitoring, legal pages | Domain, legal (Q-017) | Arch 04, 06, 07 | ⬜ |

## Parallel work that needs no design
Phase 0 (bootstrap), RLS foundations and schema for Phase 2, database state machines and tests for Phase 7, outbox infrastructure for Phase 8 can begin once their specs are APPROVED.
