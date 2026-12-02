# SPEC 13 — Analytics and Privacy
**Status:** DRAFT · **Phase:** 10 · **Blocked by:** Q-015, Q-017

## Requirements
- R-01 [PROPOSED] Collect the minimum needed: product views, store views, shares, add-to-cart, checkout start, order placed, source (`ref`), coarse device type. No cross-site tracking, no fingerprinting.
- R-02 [PROPOSED] Seller analytics show only that seller's data (RLS-enforced aggregates). Admin sees marketplace-wide.
- R-03 [PROPOSED] Consent: show a clear notice/choice for non-essential analytics where required; strictly necessary cookies (session, cart, locale) need no consent. Final text after legal review (Q-017).
- R-04 [PROPOSED] Event data retention limit (e.g. raw events 13 months, then aggregated).
- R-05 [PROPOSED] Bot filtering and rate limits on event endpoints.
- R-06 [PROPOSED] Provider decision (own tables vs privacy-friendly analytics tool) at Phase 10.
- R-07 [PROPOSED] Data subject requests (access/delete) handled by documented admin procedure.

## Acceptance criteria
- [ ] Seller A cannot query Seller B's analytics.
- [ ] No personal data in referral codes or URLs.
