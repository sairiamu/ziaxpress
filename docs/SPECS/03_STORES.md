# SPEC 03 — Stores
**Status:** DRAFT · **Phase:** 4 · **Blocked by:** none (Q-005 resolved by D-025)

## Requirements
- R-01 [AGREED, D-025] One store per seller in the MVP; schema must not make multiple stores impossible later.
- R-02 [PROPOSED] Store fields: name, slug, description, logo, banner, contact fields `call_phone` and `whatsapp_phone` (both optional, E.164; SMS uses `call_phone`; each shown publicly only if set), region/location text, return/delivery notes, delivery options (see Spec 05), seller payment instructions.
- R-03 [PROPOSED] Slug: lowercase `a-z0-9-`, 3–40 chars, globally unique, reserved-word blocklist (`admin`, `api`, `account`, `store`, `p`, `category`, `collection`, `cart`, `checkout`, `login`, …). Slug changes keep a redirect from the old slug.
- R-04 [AGREED] Store is publicly visible only when the seller is `approved` and store status is `active`.
- R-05 [PROPOSED] Store statuses: `draft`, `active`, `hidden` (seller choice), `suspended` (admin).
- R-06 [AGREED] Seller payment instructions are private: visible only to the seller and admins, and to a customer who has an order from that seller at checkout/payment time.
- R-07 [PROPOSED] Vacation/closed mode: store visible but cannot receive new orders.
- R-08 [AGREED] A store belongs to one seller; all writes verify ownership server-side and by RLS.

## Acceptance criteria
- [ ] Seller A cannot read/update Seller B's store private fields.
- [ ] Anonymous users never see draft/suspended stores or payment instructions.
- [ ] Slug uniqueness and reserved words enforced in DB and application.
