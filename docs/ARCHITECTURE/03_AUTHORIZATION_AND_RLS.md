# Authorization and RLS

**Principle:** defence in depth. UI hides, server actions authorize, RLS enforces. A bug in any one layer must not expose data.

## Roles
`anon`, `authenticated` (customer), seller (derived: approved application + store), `platform_admin` (via `platform_roles`).

## Helper functions (SQL, `security definer`, stable, with fixed `search_path`) [PROPOSED]
- `is_platform_admin()` — row exists in `platform_roles` for `auth.uid()`
- `is_approved_seller()` — approved application for `auth.uid()`
- `owns_store(store_id)` — `stores.seller_id = auth.uid()`
- `order_belongs_to_customer(order_id)` / `order_belongs_to_seller(order_id)`
Use `(select auth.uid())` inside policies for performance. Index columns used by policies.

## Access matrix (summary)
| Resource | Visitor | Customer | Seller (own) | Admin |
|---|---|---|---|---|
| Published products/stores/categories | R | R | R | R |
| Own draft products/store | – | – | CRUD | R (+moderate) |
| Other sellers' drafts/private data | – | – | – | R |
| Cart | – | own CRUD | own | – |
| Orders | – | own R, cancel (guarded) | store's orders R, advance (guarded) | R, exceptions |
| Payments | – | own R, submit | store's R, confirm/reject | R, exceptions |
| Payment instructions | – | R after order | own CRUD | R |
| Seller application + documents | – | own CRU | – | R, decide |
| Audit log | – | – | – | R |
| Email outbox | – | – | – | R |

## Rules
1. No table without RLS. Default deny; add explicit policies.
2. Status columns (order, payment, application, product status) are **not** directly updatable by clients. Changes go through RPC functions that validate the transition, check the actor, and write history.
3. Never use `user_metadata` or client-sent claims for authorization.
4. `security definer` functions set `search_path` explicitly and validate inputs; they are the only place privileged logic lives.
5. Service-role bypasses RLS: restrict it to cron/outbox/admin-job code and re-implement checks there.
6. Admin routes return 404 to non-admins; admin queries run through admin-specific policies/functions, not the service role where avoidable.
7. Storage buckets: private buckets for documents/evidence with policies mirroring table ownership; short-lived signed URLs.

## Required tests (pgTAP + integration)
- Anonymous cannot read drafts, carts, orders, payments, applications.
- Seller A cannot select/update Seller B's stores, products, orders, payments, analytics.
- Customer cannot read other customers' orders.
- Customer/seller cannot set `status` fields directly.
- Seller cannot confirm payment for another store; customer cannot confirm any payment.
- Non-admin cannot read audit_log or admin views.
