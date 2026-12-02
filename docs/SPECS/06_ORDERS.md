# SPEC 06 — Orders
**Status:** DRAFT · **Phase:** 7 · **Blocked by:** Q-009, Q-010

## Purpose
Track fulfilment of a one-seller order, independent of payment verification.

## Data rules
- R-01 [AGREED] Each order belongs to exactly one seller and one customer.
- R-02 [AGREED] Order items snapshot product title, variant options, SKU, quantity, unit price, line total, and image reference at purchase time.
- R-03 [PROPOSED] Order number: human-friendly, unique, non-sequential-guessable (e.g. `ZX-7K4M2P`).
- R-04 [AGREED] Every status change writes an `order_status_history` row (from, to, actor, time, note).

## Fulfilment status machine [PROPOSED]
`placed → confirmed → preparing → dispatched → delivered`, plus `cancelled` and `expired`.

| From | To | Who | Guard |
|---|---|---|---|
| placed | confirmed | system on payment confirmed, or seller | payment `confirmed` required |
| placed | cancelled | customer, seller, admin | payment not `confirmed`; releases reservation |
| placed | expired | system | past expiry (P-103), payment not `confirmed` |
| confirmed | preparing | seller | — |
| preparing | dispatched | seller | delivery details recorded (carrier/rider/note) |
| dispatched | delivered | seller (customer may confirm receipt) | — |
| confirmed/preparing | cancelled | seller or admin | reason required; refund handling per Q-010 (recorded, performed outside platform) |

Terminal: `delivered`, `cancelled`, `expired`. No transitions out of terminal states except admin exception (audited).

## Rules
- R-05 [AGREED] An order cannot reach `confirmed` or later unless its payment is `confirmed`.
- R-06 [PROPOSED] Payment confirmation and order confirmation are separate records; confirming payment triggers `placed → confirmed` through a server-side function in one transaction.
- R-07 [PROPOSED, P-102] Reservation released on `cancelled`/`expired`; stock decremented permanently on payment confirmation.
- R-08 [PROPOSED, P-103] Unpaid orders expire after 24h (configurable). A scheduled job performs expiry.
- R-09 [AGREED] Customers read only their own orders; sellers only their store's orders; admins all (audited reads of sensitive fields optional).
- R-10 [OPEN] Refunds, disputes, mistaken payments (Q-010). MVP records the outcome; money moves outside the platform.

## Acceptance criteria
- [ ] Transition table enforced by a single server-side function with unit tests for every allowed and disallowed edge.
- [ ] Seller A cannot see Seller B's orders (RLS test).
- [ ] Expiry job releases stock exactly once (idempotent).
- [ ] History rows exist for every transition.
