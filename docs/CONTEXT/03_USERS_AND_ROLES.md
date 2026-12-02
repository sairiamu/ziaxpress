# Users and Roles

## Personas
- **Shopper (customer):** browses and buys on a phone, pays by mobile money, communicates on WhatsApp, wants to know the seller is trustworthy and the order is real.
- **Individual seller:** sells from social media today; wants a storefront, order tracking, and a simple way to confirm payments.
- **Platform admin / reviewer:** verifies sellers, handles exceptions and disputes, moderates the catalogue, watches the marketplace.

## Capability model (AGREED principle D-004)
A person has one account. Capabilities are derived server-side, never chosen by the client:

| Actor | How derived |
|---|---|
| Visitor | Not signed in |
| Customer | Any authenticated user |
| Seller applicant | Has a seller application in draft/submitted/in_review/needs_info |
| Approved seller | Seller application `approved` AND store active |
| Suspended seller | Seller status `suspended` (read-only on existing orders; cannot publish) |
| Platform admin | Row in `platform_roles` (see Architecture doc 03) |

Customer capabilities always remain available to everyone.

## Platform admin sub-roles (PROPOSED for later)
`super_admin`, `reviewer` (seller verification), `support` (orders/payments read + exceptions). MVP can ship with a single `admin` role if simpler.
