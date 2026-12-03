# SPEC 08 — Notifications
**Status:** DRAFT · **Phase:** 8 · **Blocked by:** Q-014

## Requirements
- R-01 [AGREED, D-011] Transactional email via Resend.
- R-02 [AGREED, D-016] Business transactions write an `email_outbox` row in the same database transaction as the state change. A background job sends with retries. Checkout/payment never fails because email failed.
- R-03 [PROPOSED] Outbox fields: id, template key, recipient, locale, payload (JSON, no secrets), status (`pending|sending|sent|failed|dead`), attempts, next_attempt_at, last_error, provider_message_id, created_at, sent_at. Idempotency key prevents duplicate sends.
- R-04 [PROPOSED] Retries with exponential backoff (e.g. 1m, 5m, 30m, 2h, 12h), then `dead` and surfaced in admin.
- R-05 [PROPOSED] Templates exist in English and Swahili, chosen by recipient's preferred language. Plain-text alternative included.
- R-06 [AGREED, D-017] Sending domain verified (SPF, DKIM, and DMARC [PROPOSED]) before launch; start early.
- R-07 [PROPOSED] Webhook from Resend (delivered/bounced/complained) updates outbox status; hard-bounced addresses flagged.

## Event catalogue [PROPOSED]
| Event | Recipient |
|---|---|
| Welcome / verify email | user |
| Seller application submitted / approved / rejected / needs_info / suspended | applicant/seller (+ admin queue for submitted) |
| Order placed (with payment instructions summary) | customer |
| New order received | seller |
| Payment submitted | seller |
| Payment confirmed / rejected | customer |
| Order confirmed / dispatched / delivered / cancelled / expired | customer |
| Payment pending reminder | seller |
| Listing expiring in 7 days | seller (links to authenticated renew page; renewal is a POST action from a confirmation button, never a GET side effect) |
| Payment pending > 24h escalation | admin |
| Dead email alert | admin |

## Rules
Emails never include full payment evidence, ID documents, or secrets. Links are to authenticated pages. Marketing email is out of scope; transactional only.

## Acceptance criteria
- [ ] Order transaction commits even when Resend is down.
- [ ] Each event sends once (idempotent) and retries on failure.
- [ ] Both languages render for every template.
