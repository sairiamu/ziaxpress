# Testing Strategy

| Layer | Tool (proposed) | Scope |
|---|---|---|
| Unit | Vitest | State machines, totals, money/phone/slug utils, capability resolution, policies |
| Database | pgTAP via Supabase CLI | RLS policies, constraints, RPC functions, atomic stock reservation |
| Integration | Vitest + local Supabase | Server actions/services end to end against a real DB |
| End-to-end | Playwright | Critical journeys on mobile and desktop viewports |
| Accessibility | axe in Playwright | Key pages |
| Performance | Lighthouse CI | Public pages budgets |

## Mandatory test suites (must exist before the related phase is ✅)
1. **Authorization matrix:** each row in Authorization doc, for anon/customer/seller A/seller B/admin.
2. **Checkout integrity:** price tampering, double submit, mixed-seller rejection, own-store rejection.
3. **Concurrency:** last-unit race, payment confirm race (confirm twice), expiry vs confirm race.
4. **Payment rules:** customer cannot confirm; seller can only confirm own; duplicate reference; resubmission limit; immutable events.
5. **State machines:** every allowed and disallowed transition.
6. **Outbox:** transaction commits when email provider is down; retries; idempotency.
7. **E2E happy path:** sign up → apply → admin approves → publish product → customer orders → submits payment → seller confirms → dispatch → delivered, with emails queued.

## CI gates
Lint, typecheck, unit, DB tests, build must pass. E2E on main and release branches. No merge with failing checks.

## Rule
Agents report real command output. A phase is ✅ only when tests ran and the founder verified manually.
