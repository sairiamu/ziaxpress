# SPEC 01 — Accounts and Capabilities
**Status:** DRAFT · **Phase:** 2

## Purpose
One identity per person with capabilities that expand with seller status and admin role.

## Actors
Visitor, customer, seller applicant, approved seller, suspended seller, platform admin.

## Requirements
- R-01 [AGREED] Sign-up/sign-in via email+password and Google (Supabase Auth).
- R-02 [PROPOSED] Email verification required before checkout and before submitting a seller application.
- R-03 [AGREED] On sign-up, a `profiles` row is created automatically (database trigger) with display name, phone (optional), preferred language.
- R-04 [AGREED] Everyone has customer capabilities permanently, including sellers and admins.
- R-05 [AGREED] Capabilities are derived server-side from database state (seller application status, store status, `platform_roles`). The client never supplies role or status.
- R-06 [PROPOSED] Phone numbers are stored in E.164 (+255…), validated server-side.
- R-07 [PROPOSED] Preferred language (`en`|`sw`) stored on profile; default from browser locale.
- R-08 [PROPOSED] Account deletion/deactivation: users can request it; records tied to orders are retained (anonymised where legal), see Q-017.
- R-09 [AGREED] Authorization never relies on `user_metadata` (user-editable). Use database tables or `app_metadata` set only by the server.
- R-10 [PROPOSED] Rate-limit sign-in, sign-up, password reset, and email-resend endpoints.

## Session and route protection
- Public routes: marketplace, product, store, category pages.
- `/account/**` requires authentication. `/account/store/**` requires approved or applicant seller capability (applicants see only application status). `/admin/**` requires platform admin; non-admins receive 404 (not 403) to avoid revealing the admin area.
- Every protected server action/route handler re-checks authorization itself.

## Edge cases
Google and email accounts sharing one address (link, do not duplicate) · unverified email attempts checkout · admin who is also a seller · user deleted while having orders · expired session mid-checkout (preserve cart, return after login).

## Acceptance criteria
- [ ] New user has a profile row immediately after sign-up.
- [ ] A customer cannot reach `/admin/**` or seller tools by URL manipulation.
- [ ] Tampering with request bodies/cookies cannot grant seller or admin capability.
- [ ] Capability resolution function has unit tests for every actor row in CONTEXT/03.
