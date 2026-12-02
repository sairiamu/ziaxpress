# SPEC 07 — Manual Mobile-Money Payments (MVP)
**Status:** DRAFT · **Phase:** 7 · **Blocked by:** Q-007 (network list), Q-020 (required proof fields), Q-010

## Purpose
Let the customer pay the seller outside the app and let the seller verify it, with a full audit trail.

## Flow [AGREED]
1. Order placed → payment record `awaiting_payment` with expected amount.
2. App shows the seller's payment instructions.
3. Customer pays outside the app.
4. Customer submits payer phone, network, transaction reference [PROPOSED mandatory, Q-008], and optional evidence (screenshot).
5. Payment → `submitted`.
6. Seller reviews against their own mobile-money history.
7. Seller confirms or rejects.

**The UI must tell customers that submitting details is not proof of payment.** [AGREED]

## Founder clarification (2026-12-02, D-026)
The customer attaches their payment information at checkout so the seller has a **reference** to verify against their own mobile-money history. It supports the seller's decision; it is never automatic proof. Which fields are mandatory (reference, screenshot, or either) is Q-020. Until decided, build the form to support payer phone, network, reference, and an optional screenshot, with required-ness driven by one configuration constant.

## Payment status machine [PROPOSED]
`awaiting_payment → submitted → confirmed | rejected`; `rejected → submitted` (resubmission, max 3 attempts, then admin review); `awaiting_payment | submitted → expired`.

| From | To | Who | Notes |
|---|---|---|---|
| awaiting_payment | submitted | customer (order owner) | validates phone, reference format, amount shown |
| submitted | confirmed | owning seller (or admin exception) | records amount received; must equal expected |
| submitted | rejected | owning seller (or admin) | reason required (enumerated + free text) |
| rejected | submitted | customer | increments attempt counter |
| awaiting_payment/submitted | expired | system | order expiry |

## Rules
- R-01 [AGREED] Payments are separate records from orders; one order may have multiple submission attempts over time.
- R-02 [AGREED] Stored per payment: order, seller, payer phone, reference, network, expected amount/currency, status, submitted_at, decided_by, decided_at, decision reason, internal note, evidence path.
- R-03 [AGREED] Only the owning seller or an admin can confirm/reject. Customers cannot.
- R-04 [PROPOSED] Duplicate reference detection: normalise the reference (trim/uppercase); the same reference cannot be used on a second payment for the same seller while a prior one is `submitted` or `confirmed`. Collisions block submission or flag for admin.
- R-05 [PROPOSED] Seller can confirm only when received amount equals expected. Under/overpayment: seller rejects with reason `amount_mismatch` and the parties resolve outside the platform; admin can record an exception with note. [OPEN Q-010]
- R-06 [PROPOSED] Reminders: seller notified on submission; reminder after 6h pending; admin queue entry if pending > 24h.
- R-07 [PROPOSED] Evidence images stored privately (P-101), visible to customer, owning seller, admins only.
- R-08 [AGREED] Every status change writes `payment_events` (immutable): actor, from, to, time, reason.
- R-09 [AGREED] Provider abstraction: a `PaymentProvider` interface (initiate, handleCallback, getStatus, normalise) with `manual_mobile_money` as the only MVP implementation. No pretend automation.
- R-10 [PROPOSED] Rate-limit submissions per user/order.
- R-11 [AGREED] No wallet, escrow, payouts, or commission settlement.

## Edge cases
Customer pays but order expires · seller confirms wrong order · wrong network selected · seller unresponsive · seller suspended with pending payments · customer disputes a rejection · duplicate evidence images.

## Acceptance criteria
- [ ] No code path marks `confirmed` from customer input.
- [ ] Seller A cannot confirm Seller B's payment (RLS + server test).
- [ ] Immutable event rows (no update/delete policy).
- [ ] Amount comes from the order, not the request.
- [ ] Duplicate reference handling tested.
