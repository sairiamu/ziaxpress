# Environments and Deployment

Region: Supabase Frankfurt (D-024) for both staging and production; Vercel functions `fra1`.

## Environments [PROPOSED]
| Env | App | Database | Purpose |
|---|---|---|---|
| Local | `next dev` | Supabase CLI local stack | Development and DB tests |
| Preview | Vercel preview per PR | Supabase **staging** project | Review, E2E |
| Production | Vercel production | Supabase **production** project | Live |

Separate Supabase projects for staging and production. Separate Cloudinary folders or environments (or separate accounts) and separate Resend API keys/domains per environment.

## Environment variables (names only; values never committed)
`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or the newer publishable key; check current Supabase docs), `SUPABASE_SERVICE_ROLE_KEY` (or secret key), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `RESEND_WEBHOOK_SECRET`. Validate all at startup with a zod env schema; fail fast.

## Migrations
Supabase CLI; SQL files in `/supabase/migrations`, ordered, reviewed, never edited after merge (add a new migration). Applied to staging first, then production, via CI or a documented manual step. No schema changes made in the dashboard without capturing them as a migration.

## CI/CD [PROPOSED]
GitHub Actions: install → lint → typecheck → unit → start Supabase → DB tests → build. Vercel deploys previews on PR and production on merge to `main`. Protected `main`, required checks, required review (founder or Claude-assisted review notes).

## Observability
Vercel logs and analytics; error tracking (e.g. Sentry) before launch; uptime check on a `/api/health` route; alerting on dead emails and failed cron jobs.

## Release checklist (Phase 11)
RLS review · secrets audit · backups and restore drill · domain + SPF/DKIM/DMARC verified · legal pages · performance budgets met · seed categories loaded · admin accounts provisioned · rollback plan written.
