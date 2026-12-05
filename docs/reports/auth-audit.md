# Auth audit and mail-service health

**Date:** 2026-12-04
**Scope:** Report-only review of auth code, the existing foundation migration, local checks, read-only Supabase and Resend API checks. No application, configuration, dependency, or migration files were changed for this audit. No signup or reset email was sent.

## Findings

### High — live profile tables are not visible through Supabase REST

The Supabase Auth health endpoint returned HTTP 200. Read-only anonymous REST requests for `profiles`, `seller_profiles`, and `platform_admins` each returned HTTP 404; the `profiles` response identified `PGRST205` (table not found in schema cache). This does not prove the RLS policies deny anonymous access. The migration exists locally, but the live schema state could not be confirmed. Verify that migration 0001 was applied and that PostgREST has refreshed its schema cache, then test access with anonymous and authenticated users.

### High — configured auth email templates do not match the confirmation callback contract

The checked-in template document links to `{{ .SiteURL }}/auth/confirm` and nests `{{ .RedirectTo }}` inside a `next` query parameter. The application callback is locale-prefixed (`/{locale}/auth/confirm`), expects `token_hash` and a supported `type`, and validates `next` as a local allowlisted path. The server signup/recovery actions already pass a localized callback as `emailRedirectTo`. The template path and nested destination therefore disagree with the callback contract; confirmation can lose locale/seller intent and the recovery destination can be rejected. This is code-reviewed only; no real email was sent. Align the deployed Supabase templates and application callback contract, then verify links from actual messages.

### Medium — seller fixture Server Actions do not use the Supabase seller guard

The seller orders, products, and shipping action modules use `getCurrentSeller()` backed by the in-memory seller fixture. That helper is not a Supabase identity/ownership check. Other seller action areas use the fixture-oriented `requireSeller()` helper in `src/lib/auth.ts`, which also does not establish a Supabase seller identity. Current actions mutate fixture state rather than persisted seller data, but these action boundaries must use a verified Supabase user and bind ownership to that user's ID before they are connected to persistent data. The route layouts do apply server guards; that does not replace action-level authorization.

### Low — encoded dot segments can escape the redirect prefix allowlist

The redirect validator rejects external URLs, protocol-relative URLs, backslashes, and encoded slash/backslash/colon variants covered by tests. It accepts `/account/%2e%2e/admin`; the browser URL parser normalizes this path to `/admin`. This does not bypass the admin server guard by itself, but it violates the intended `/account`-prefix allowlist. Add dot-segment normalization/rejection and regression tests, including encoded and multiply encoded variants.

## Review summary

### Build and test health

- `pnpm lint` — exit 0; 0 errors and 2 warnings: unused `_now` in `src/modules/seller/dashboard/repository.ts:8` and `src/modules/seller/orders/repository.ts:13`.
- `pnpm typecheck` — exit 0 (`tsc --noEmit`).
- `pnpm test` — exit 0; 30 test files passed, 130 tests passed. Vite printed its informational `vite-tsconfig-paths` resolver warning.
- `pnpm build` — exit 0; Next.js 16.4.6 compiled, TypeScript completed, and 109/109 pages were generated. The localized route table includes `/sw` and `/en` auth and account routes. This is a production build check, not a browser-level locale/session test.

The test suite includes redirect, guard, seller-intent, auth schema/action, and confirmation route tests. Existing redirect tests cover `//evil.com`, `https://x`, `/\\evil`, encoded separators, and encoded schemes. The dot-segment case above is not covered. The migration has 20 pgTAP assertions in `supabase/tests/database/0001_auth_foundation.test.sql`; they were not run because the repository has no `supabase/config.toml` and no live database test was authorized.

### Database and RLS

`supabase/migrations/0001_auth_foundation.sql` creates `profiles`, `seller_profiles`, and `platform_admins`, enables RLS on each, revokes client table privileges before granting the needed profile and seller-profile access, and defines owner-select/profile-owner-update/seller-owner-select policies. The platform-admin table has no client policy or client grant. The auth-user trigger function is `SECURITY DEFINER` with a fixed empty `search_path`; it copies only `full_name` from raw user metadata. Migration code was reviewed, not executed against a database.

Live checks were read-only and returned status/error codes only; no row contents were requested or displayed. Live anon requests produced the 404/PGRST205 result above, so live RLS behavior, authenticated ownership isolation, and trigger behavior remain unverified.

### Routes, guards, redirects, and validation

- Server guards obtain claims and confirm the user with Supabase Auth; no server `getSession()` authorization use was found. `requireAdmin` checks membership in `platform_admins` server-side.
- `/account/**` is behind the verified-email layout guard. `/account/store/**` is additionally behind the seller guard. An `/admin/**` route group is not present, and `requireAdmin` is not yet wired to an admin route.
- Seller signup intent is carried through the confirmation flow, not used as authorization metadata. The confirmation route checks confirmed email before creating/promoting a pending seller profile; it does not grant approved status.
- Zod validation covers name, normalized email, password length, locale, intent, terms acceptance, and auth form inputs. Server actions sanitize redirects.
- `safeRedirectPath` allows only account-related destinations and falls back to `/account`; the dot-segment edge case is noted above.

### Enumeration, errors, and logs

Signup handles duplicate-account codes by returning the same verify-email outcome. Password-reset requests return a generic sent response for both success and failure. Login gives a dedicated unconfirmed-email path after the credentials attempt, as required by the current flow. Resend failures can return `resendUnavailable`; live rate-limit and account-enumeration behavior was not tested. No auth action logging of submitted credentials or tokens was found. The seller account error boundary logs the caught error object and displays its message; production error-message exposure should be reviewed before connecting sensitive backend failures to that boundary.

### Session refresh, locale, accessibility

The Next.js proxy creates the Supabase SSR client, reads/updates request cookies, calls `getClaims()`, and composes the response with next-intl routing configured for `sw` and `en` with locale prefixes. The production build confirms both localized route trees compile. No interactive browser test was run, so actual refresh behavior and cookie attributes (`Secure`, `SameSite`, `Path`, expiry) are not verified from a request.

Auth forms reviewed in code include labels, autocomplete attributes, and descriptive error associations. Locale message parity is covered by the existing test suite. Screen-reader behavior, keyboard flow, and layout at 360px were not browser-verified.

## Mail-service health

- Supabase Auth health endpoint: HTTP 200.
- Supabase SMTP provider, sender address, Site URL, redirect allowlist, and auth rate limits: unknown; these settings are managed in the Supabase dashboard and are not established by the repository.
- Read-only Resend domain list: HTTP 200; two domains returned, one verified with DKIM/SPF verified, one in `not_started` state. The intended auth sender domain could not be identified from repository configuration.
- Read-only Resend sent-email listing: latest 100 records checked; zero matched the configured test recipient. Resend documents that the listing provides sent-message metadata and `last_event`; this check does not establish Supabase SMTP delivery or inbox arrival. [Resend List Sent Emails API](https://resend.com/changelog/list-sent-emails-endpoint)
- `AUDIT_ALLOW_LIVE` was unset/false. No registration, resend, or password-reset message was triggered. No user was created.

## Manual Supabase checks for the founder

1. Confirm migration 0001 has been applied to the intended Supabase project. If applied but REST still returns `PGRST205`, refresh/reload the PostgREST schema cache using the dashboard-supported method, then retry the table checks.
2. In **Authentication → SMTP Settings**, confirm custom SMTP is enabled, host `smtp.resend.com`, port `465`, username `resend`, and sender address uses the verified domain intended for auth mail. Do not share the SMTP password.
3. In **Authentication → URL Configuration**, confirm the Site URL and redirect URLs cover local development, preview deployments, and production, including the locale-prefixed confirmation and recovery callbacks.
4. Review email rate limits after custom SMTP is configured; confirm they suit expected signup/resend/reset use.
5. Confirm email verification is enabled and minimum password length is at least 8.
6. With a test mailbox, perform one registration, resend, and password reset. Check Supabase Auth logs and Resend logs for accepted/delivered/bounced status, spam placement, sender name, and that links retain the requested locale and destination.
7. Once schema is available, verify anonymously that no profile/seller/admin rows are readable, verify a user can read only their own profile and seller profile, verify profile updates cannot modify identity fields, and verify clients cannot write seller status or platform-admin membership.

## Commands and external checks

Commands run:

```text
pnpm lint       -> exit 0; 0 errors, 2 existing unused-variable warnings
pnpm typecheck  -> exit 0; tsc --noEmit
pnpm test       -> exit 0; 30 files, 130 tests passed
pnpm build      -> exit 0; Next.js build successful, 109/109 pages generated
```

Read-only external checks: Supabase Auth health GET; anonymous REST GETs for the three profile tables; Resend GET `/domains`; Resend GET `/emails?limit=100`. They returned the sanitized results summarized above. No secrets, credentials, tokens, mailbox addresses, or row data are included in this report.

## Assumptions and limitations

- The local Supabase credentials point to the intended audit project; the audit displayed only whether relevant environment variables were set, never their values.
- A test recipient was configured, but its address is intentionally omitted.
- Supabase dashboard settings, actual mail delivery, live RLS behavior, browser cookie attributes, and mobile/accessibility behavior could not be verified.
- Existing unrelated working-tree changes were present before this report was added and were left untouched.

## Files changed for this audit

- `docs/reports/auth-audit.md` (this report only)

## Follow-up live Supabase check (2026-12-05)

After the initial audit, I repeated anonymous Data API GETs using only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from `.env`. Auth health returned HTTP 200. Correct-column requests for `profiles`, `seller_profiles`, and `platform_admins` each returned HTTP 401 with Postgres code `42501` (insufficient privilege); no rows were returned. The earlier HTTP 404 / `PGRST205` result did not reproduce. This confirms the anonymous Data API cannot read these tables and that the relations are now recognized, but does not verify authenticated owner policies, column update restrictions, or trigger behavior.

I attempted `npx supabase test db --remote=<project-ref> supabase/tests/database/0001_auth_foundation.test.sql`. The CLI stopped before executing SQL with `DbConfigIpv6Error` because this network does not support the project's direct IPv6 database connection; it suggested using the project's IPv4 connection-pooler URL. No Postgres connection URL/password is configured in `.env`, so the pgTAP assertions remain unexecuted against the live database. No database writes, migrations, test accounts, or emails were made.
