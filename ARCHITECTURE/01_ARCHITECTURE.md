# Architecture Overview

**Style:** modular monolith in one Next.js (App Router) app on Vercel; Supabase for data/auth/storage; Cloudinary for public media; Resend for email. No microservices (D-012).

## Proposed repository layout [PROPOSED]
```
/docs                       these foundation docs
/src
  /app                      routes only (thin): (public), (auth), account/, admin/, api/
  /modules/<domain>/        accounts, sellers, stores, catalogue, cart, orders, payments,
                            notifications, sharing, admin, analytics
      schema.ts             zod schemas (input/output)
      service.ts            business logic (pure where possible)
      repository.ts         database access
      policies.ts           authorization rules for the domain
      actions.ts            server actions (thin: validate → authorize → service)
      components/           domain UI
  /components/ui            design-system primitives
  /lib                      supabase clients, cloudinary, resend, i18n, money, phone, slug, logger, errors
/supabase
  /migrations               ordered SQL, reviewed
  /tests                    pgTAP RLS tests
  seed.sql
/tests                      unit, integration, e2e
```

## Route groups [PROPOSED, P-104]
- Public: `/`, `/p/{slug}`, `/store/{slug}`, `/category/{slug}`, `/collection/{slug}`, `/cart`, `/checkout`
- Account: `/account/**` (customer), `/account/store/**` (seller tools)
- Admin: `/admin/**` (separate layout, own authorization)
- API: `/api/**` only for webhooks (Resend, Cloudinary), cron, and health. Prefer server actions for app mutations.

## Layering rules
1. Route files and components contain no business rules.
2. Mutations: validate (zod) → authenticate → authorize → service → repository → audit/outbox.
3. Business rules (state machines, totals, stock) live in `service.ts` and database functions; they are unit tested.
4. Critical multi-step writes (place order, confirm payment, reserve stock) execute as **one database transaction** (Postgres function / RPC) so they are atomic and cannot be bypassed from the client.
5. Cross-module calls go through a module's public service API, not its repository.

## Data access clients
- **Browser/server user client:** anon/publishable key + user JWT; RLS applies. Default everywhere.
- **Service-role client:** server-only, used for trusted operations (outbox processing, cron, admin jobs). Never in client bundles. Every use is justified in code comments and reviewed.

## Background work
Outbox sender, order/payment expiry, reminders, media cleanup. Triggered by Vercel Cron or Supabase `pg_cron` (P-105). Jobs are idempotent and protected by a secret/header (`CRON_SECRET`). Verify Vercel plan cron frequency limits before relying on per-minute schedules.

## Rendering strategy [PROPOSED]
Public marketplace pages: server-rendered/ISR with revalidation on product changes. Dashboards: dynamic, authenticated, minimal client JS. Heavy interactivity only where needed (cart, forms).

## Performance budgets [PROPOSED]
Mobile LCP < 2.5s on mid-range Android with 4G; JS per public page kept small; images via Cloudinary responsive derivatives; no layout shift on product pages.

## Region [AGREED, D-024]
Supabase: Central EU (Frankfurt). Vercel functions: Frankfurt (`fra1`), co-located with the database. Tanzania has no Supabase region, so users are far from the database: minimise round trips, avoid chatty client-side queries, cache and revalidate public pages, prefer one database call per page/action (RPC functions), and keep media on Cloudinary's CDN. Cross-border personal-data rules need local legal review (Q-017).
