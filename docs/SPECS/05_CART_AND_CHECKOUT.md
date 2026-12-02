# SPEC 05 — Cart and Checkout
**Status:** DRAFT · **Phase:** 6 · **Blocked by:** Q-019 (delivery coverage granularity)

## Requirements
- R-01 [AGREED, D-007] One seller per checkout. A cart may hold items from several sellers, but checkout processes one seller group at a time. [PROPOSED] The cart UI groups items by seller and each group has its own "Checkout" action.
- R-02 [PROPOSED] Carts persist for signed-in users (database). Guest carts live in a cookie/local storage and merge on sign-in.
- R-03 [AGREED] Cart stores references (variant id, quantity) only; prices are always read fresh from the database.
- R-04 [PROPOSED] On checkout start, the server validates: product published, seller approved and store active/open, variant available, quantity ≤ available stock, price unchanged since displayed (else show updated price and require reconfirmation).
- R-05 [PROPOSED] Checkout requires: verified email, contact name, contact phone (E.164), delivery address (region, district, optional ward/street, landmark) or a pickup choice, a chosen delivery option, optional note to seller.
- R-06 [AGREED, D-027] Delivery is seller-managed. The buyer sees the delivery options the seller offers for the buyer's area, chooses one, and pays its fee as part of the order total. See Delivery options below.
- R-07 [PROPOSED] Totals: subtotal + delivery fee = total, all integer TZS, computed server-side. No taxes/discounts in MVP unless added by decision.
- R-08 [AGREED] Placing an order creates: order, order items (snapshots), stock reservation, and a payment record in `awaiting_payment`, in one database transaction.
- R-09 [PROPOSED] Placing is idempotent: a client-generated idempotency key prevents duplicate orders on retry/double-tap.
- R-10 [PROPOSED] The customer cannot buy from their own store.
- R-11 [AGREED, D-018] Order confirmation page shows seller payment instructions and a "Chat with seller on WhatsApp" button with a prefilled message including order number.

## Edge cases
Item becomes unavailable between cart and checkout · seller gets suspended mid-checkout · price edited mid-checkout · network drop on submit · cart containing own-store item · quantity limits per line (PROPOSED max 99).

## Acceptance criteria
- [ ] Tampering with price/total in the request has no effect.
- [ ] Double submit creates one order.
- [ ] Checkout with mixed-seller selection is impossible; the server rejects it.
- [ ] Failed validation leaves stock unchanged.

## Delivery options (D-027)
**Agreed:** the seller manually adds their own delivery services; a seller may deliver only to certain regions or only within a city; the buyer sees the offer and chooses to pay for the delivery provided.

**Proposed detail:**
- R-D1 A store has zero or more delivery options. Fields: name, description (optional), coverage, fee (integer TZS), estimated time (free text, e.g. "1–2 days"), active flag. A pickup option (fee 0, with pickup location text) is an ordinary option type.
- R-D2 Coverage is a list of regions, or districts/cities within a region (granularity: Q-019). Coverage values come from a seeded reference table (P-108), not free text.
- R-D3 At checkout the server computes eligible options by matching the buyer's address to each option's coverage. Only eligible, active options are shown.
- R-D4 If the buyer has no eligible option, checkout is blocked for that seller with a clear message and the "Chat with seller on WhatsApp" action, because the seller does not deliver to that area.
- R-D5 The chosen option's name, fee, estimated time, and the delivery address are **snapshotted** on the order. Later seller edits never change existing orders.
- R-D6 Total = items subtotal + delivery fee, computed server-side. The delivery fee is part of the single payment the buyer sends to the seller.
- R-D7 The seller can see the buyer's delivery address only for their own orders, and only the fields needed to deliver.
- R-D8 The platform does not dispatch, track, or insure couriers. Delivery responsibility rests with the seller; failed delivery, returns, and refunds follow Q-010.
- R-D9 A product-level "free delivery" or per-item delivery rules are not in the MVP.

## Acceptance (delivery)
- [ ] An address outside every option's coverage cannot complete checkout for that seller.
- [ ] Tampering with the delivery fee or option id in the request has no effect.
- [ ] Editing a delivery option after an order does not alter that order.
