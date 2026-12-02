# Glossary

| Term | Meaning |
|---|---|
| Account | A person's single ZiaXpress login/profile |
| Capability | A feature set unlocked by role, status, or membership |
| Customer | Any signed-in user acting as a buyer |
| Seller | A user with an approved seller application |
| Seller application | Request to sell, with verification data, reviewed by admin |
| Store | A seller's public storefront (one per seller in MVP, see Q-005) |
| Product / Variant | Sellable item / purchasable option combination with its own price and stock |
| Order | A customer's purchase from exactly one seller |
| Order item | Snapshot of a purchased variant at purchase time |
| Delivery option | A seller-defined way to deliver (name, coverage, fee, ETA) or pickup, chosen by the buyer at checkout |
| Fulfilment status | Where the order is in processing/delivery |
| Payment | Separate record of a payment attempt for an order |
| Payment status | Where the payment is in verification |
| Manual payment | Customer pays seller via mobile money outside the app; seller verifies |
| Payer reference | Transaction reference/ID submitted by the customer |
| Reservation | Stock held for an unpaid order until it is paid or expires |
| Outbox | Table of pending emails/notifications processed by a background job |
| Audit log | Append-only record of who did what and when for sensitive actions |
| RLS | Postgres Row Level Security |
| TZS | Tanzanian shilling, stored as integer |
| Slug | Stable human-readable URL segment |
| Attribution | Recording which share/referral link led to a visit or order |
