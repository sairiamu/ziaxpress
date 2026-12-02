# Conceptual Data Model

Conceptual only. Exact columns/migrations are written per phase after the matching spec is APPROVED.

## Conventions
- `id uuid` primary key (`gen_random_uuid()`); `created_at`, `updated_at` `timestamptz`.
- Money: integer TZS in `bigint` columns named `*_tzs`. CHECK `>= 0`.
- Enums as Postgres enums or CHECK-constrained text; keep status lists in one place.
- Soft delete (`deleted_at`) only where history matters; otherwise restrict deletes.
- Foreign keys everywhere; indexes on FKs and common filters.
- **RLS enabled on every table in its creating migration.**
- Append-only tables (`audit_log`, `order_status_history`, `payment_events`): no UPDATE/DELETE policies.
- Case-insensitive unique slugs (`citext`).

## Entities
| Group | Tables |
|---|---|
| Identity | `profiles`, `platform_roles` |
| Seller | `seller_applications` (no document table in MVP, D-028), `stores`, `store_payment_methods`, `store_delivery_options`, `store_delivery_coverage` |
| Reference data | `tz_regions`, `tz_districts` (seeded, P-108) |
| Catalogue | `categories`, `products`, `product_images`, `product_options`, `product_variants`, `collections`, `collection_items` |
| Inventory | `stock_reservations` (stock lives on `product_variants`) |
| Commerce | `carts`, `cart_items`, `addresses`, `orders`, `order_items`, `order_status_history` |
| Payments | `payments`, `payment_events` |
| Messaging | `email_outbox` |
| Governance | `audit_log`, `moderation_actions` |
| Sharing/analytics | `share_events`, `referral_codes`, `analytics_events` (scope per Spec 13) |

## Key relationships
- `profiles.id = auth.users.id`
- `stores.seller_id → profiles.id` (unique in MVP, constraint easy to drop)
- `products.store_id → stores.id`; `product_variants.product_id → products.id`
- `orders.customer_id → profiles.id`, `orders.store_id → stores.id` (exactly one store per order)
- `orders` snapshot delivery: option name, fee (`delivery_fee_tzs`), estimated time, address fields, contact phone
- `order_items.order_id → orders.id` with snapshot columns (title, options JSON, sku, unit_price_tzs, quantity, line_total_tzs); `variant_id` kept as nullable reference only
- `payments.order_id → orders.id`; `payment_events.payment_id → payments.id`

## Integrity rules enforced in the database
- Stock never negative; reservation changes atomic.
- Order `store_id` equals the store of every item's product.
- Payment confirmation updates order status in the same transaction.
- Unique `(store_id, normalised_reference)` for active payments (duplicate detection).
- Status transitions validated by database functions; direct table updates to status columns are denied by RLS for non-service roles.

## Multi-seller readiness (D-007)
Orders are per seller. A later multi-seller cart can create a "checkout group" that owns several orders without schema rewrites. Do not add the group table now.
