# SPEC 10 — Platform Admin Panel
**Status:** DRAFT · **Phase:** 3, 9 · **Blocked by:** Q-006, Q-018

## Requirements
- R-01 [AGREED, D-022] Separate route group (`/admin/**`), layout, and navigation inside the same app; its own authorization check on every page, action, and query.
- R-02 [PROPOSED] Non-admins receive 404 on admin routes.
- R-03 [PROPOSED] Admin capabilities (MVP): seller application review queue; user and seller list/search; suspend/reinstate sellers; product and store moderation (unpublish/remove with reason); category management; marketplace-wide order and payment views; payment exception queue (stuck/pending > 24h, duplicate references, resubmission limit reached); email outbox health; audit log viewer; basic metrics.
- R-04 [AGREED] Every admin mutation requires a reason where it affects a user's business or money, and writes an audit log entry.
- R-05 [PROPOSED] Admin overrides of order/payment transitions are possible only through explicit "exception" actions, with mandatory reason, clearly flagged in history.
- R-06 [PROPOSED] Admin reads of sensitive data (verification documents, payment evidence) are logged.
- R-07 [PROPOSED] Admin sessions: require recently verified authentication for destructive actions; MFA for admin accounts recommended before launch.
- R-08 [PROPOSED] Admin accounts are granted only via a controlled server-side process (seed/CLI/another admin), never self-service.

## Acceptance criteria
- [ ] Non-admin direct URL/API calls fail at server and RLS level.
- [ ] Every admin mutation produces an audit row (who, what, target, reason, time).
- [ ] Sensitive-data reads are logged.
