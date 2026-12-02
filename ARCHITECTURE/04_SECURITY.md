# Security

## Secrets
Only in Vercel/Supabase environment settings and local `.env.local` (gitignored). Never committed. Rotate on suspicion. `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`, `CRON_SECRET` are server-only; never prefix with `NEXT_PUBLIC_`.

## Threat focus for this product
| Threat | Controls |
|---|---|
| Fake sellers (no documents collected, D-028) | Manual human verification, phone check, new-seller cap, report/suspend tools, honest "Verified" wording |
| Fake payment claims | Seller verification; payment never auto-confirmed; duplicate-reference checks; audit trail |
| Seller data leakage | RLS + tests; server-side ownership checks |
| Price/total tampering | Server recomputation; snapshots |
| Account takeover | Email verification, rate limits, secure session handling, MFA for admins |
| Malicious uploads | Server-signed Cloudinary uploads, type/size limits, private buckets for sensitive files |
| Sensitive document exposure (payment evidence now; ID documents only if collected later) | Private storage, signed URLs, restricted access, access logging, retention limits |
| Overselling/race conditions | Atomic stock reservation in DB |
| Abuse/spam | Rate limiting (auth, checkout, payment submit, uploads, events), bot protection if needed |
| Injection/XSS | Parameterised queries via Supabase client; escape output; sanitise rich text (or avoid rich text); CSP headers |
| CSRF | Server actions with same-origin checks; SameSite cookies; verify Origin on route handlers |
| Webhook forgery | Verify signatures (Resend, Cloudinary); cron secret |
| Insider misuse | Audit log, sensitive-read logging, least-privilege admin roles |

## Baselines
- HTTPS only, HSTS; security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame protections).
- Input validation with zod at every server boundary; output encoding by framework.
- Dependency hygiene: lockfile, automated vulnerability alerts, no unreviewed new dependencies.
- Error handling: user-safe messages; detailed errors only in server logs (no PII, no secrets).
- Logging: structured, with request id; never log tokens, documents, or full phone numbers (mask).
- Backups: Supabase backups enabled for production; restore drill before launch (Phase 11).
- Data minimisation and retention schedule documented before launch (D-028, Q-017).

## Incident basics [PROPOSED]
Documented procedure: disable affected feature flag/route, rotate secrets, preserve logs, notify affected users as legally required, post-mortem.
