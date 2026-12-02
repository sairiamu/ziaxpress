# Open Questions

Do not invent answers. Resolve in sequence; move resolved items into `05_DECISIONS.md`.

## Resolved
| ID | Resolution |
|---|---|
| Q-001 | Frankfurt (D-024) |
| Q-003 | Verification model decided: email verification then manual human review; no documents collected (D-028) |
| Q-005 | One store per seller (D-025) |
| Q-011 | Seller-managed delivery options (D-027); remaining detail in Q-019 |

## Open
| ID | Question | Needed by | Notes |
|---|---|---|---|
| Q-002 | Launch product categories | Phase 4 | |
| Q-004 | Re-submission rules after rejection; can sellers edit while `in_review`? | Phase 3 | Spec assumes lock while in review. |
| Q-006 | Product moderation and takedown rules, prohibited items | Phase 9 | |
| Q-007 | Which mobile-money networks are supported, and what instructions must sellers provide? | Phase 7 | |
| Q-009 | Payment deadline and order expiry | Phase 7 | Spec default 24h (P-103). |
| Q-010 | Cancellation, refund, dispute, mistaken-payment, under/overpayment, failed-delivery rules | Phase 7 | Manual refunds happen outside the platform; platform records the outcome. |
| Q-012 | What happens to existing orders when a seller is suspended | Phase 3 | |
| Q-013 | Commercial model: commissions, subscriptions, listing fees | Post-MVP | Manual payment makes collection hard. |
| Q-014 | Notification channels beyond email | Phase 8 | |
| Q-015 | Seller/admin analytics scope | Phase 10 | |
| Q-016 | Domain name, URL and SEO rules | Phase 5 | |
| Q-017 | Legal: terms, privacy, seller agreement, consumer protection, "Verified" wording, cross-border storage of personal data (EU region) | Phase 11 | Needs local legal review. |
| Q-018 | Support model and response targets | Phase 9 | |
| Q-019 | Delivery coverage granularity: region only, or district/city? Pickup allowed? Can a seller offer several options for one area? | Phase 6 | Spec assumes regions or districts, pickup allowed, several options allowed (PROPOSED). |
| Q-020 | Required payment info from the buyer: transaction reference mandatory, screenshot mandatory, or either one? | Phase 7 | Form is built config-driven until decided. |
| Q-021 | Default language and URL style for locales (`/en`, `/sw` prefixes vs cookie) | Phase 0 | |
| Q-022 | Repository name and GitHub organisation/account | Phase 0 | |
