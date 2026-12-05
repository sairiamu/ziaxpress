# Supabase local and hosted setup

The Supabase CLI project is initialized locally. No hosted project was linked or changed while preparing this guide.

## Initialize the local CLI project

From PowerShell at the repository root, run:

```powershell
npx supabase init
npx supabase config convert --to toml
```

Recent Supabase CLI versions create `supabase/config.jsonc`; the second command converts it to the requested `supabase/config.toml`. Keep the CLI at version 3.3.0 or newer for this conversion command. Existing `supabase/migrations` and `supabase/tests` remain the source of truth. The config format behavior is documented in the [Supabase CLI config format guide](https://supabase.com/docs/guides/local-development/cli/config-formats).

## Link and push to the intended hosted project

Only do this after confirming the target project and its environment. Replace the placeholder with the project's reference from the Supabase dashboard:

```powershell
npx supabase login
npx supabase link --project-ref "<project-ref>"
npx supabase db push --remote
```

`db push --remote` applies local migrations that are not recorded as applied on the linked hosted project. Review the migration list and target project before pushing. The commands in this section were documented only; they were not run for this task.

### If migration 0001 was already applied in the SQL Editor

First verify that the SQL change is already present in the intended project. Then update only the remote migration history record so a future push does not try to apply it again:

```powershell
npx supabase migration repair --status applied 0001 --remote
```

This is a hosted migration-history update and should only be run after confirming the migration was manually applied. Do not use it to hide a failed or partially applied migration.

To refresh PostgREST after a schema change, open **SQL Editor** in the intended Supabase project and run:

```sql
NOTIFY pgrst, 'reload schema';
```

## Run database tests locally

Install and start Docker Desktop first. These commands use the local Supabase stack; they do not link to or push to a hosted project:

```powershell
npx supabase start
npx supabase test db
npx supabase stop
```

`supabase test db` runs the pgTAP files under `supabase/tests`. The local stack may take time to download its Docker images on first start. The repository's database test file is `supabase/tests/database/0001_auth_foundation.test.sql`.

## Auth redirect URL allowlist

Set the production **Site URL** to the canonical production origin in **Authentication → URL Configuration**. Add these redirect patterns to **Redirect URLs**, replacing placeholders with the actual Vercel project/team and production host:

```text
http://localhost:3000/**
https://*-<team-or-account-slug>.vercel.app/**
https://<production-domain>/**
```

The application sends localized callbacks at `/sw/auth/confirm` and `/en/auth/confirm`; the recovery template uses the same callback route. The wildcard patterns must match the callback origin. Prefer exact production callback URLs if desired; keep the two locale paths allowed. Supabase documents the Vercel preview wildcard format and recommends exact production redirect paths in its [Auth Redirect URLs guide](https://supabase.com/docs/guides/auth/redirect-urls).
