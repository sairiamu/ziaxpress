# Supabase migration history

Migration `0002_service_role_grants.sql` matches grants that were already run manually
in the live project's SQL editor. After confirming the target project and that the SQL
has been applied, mark the migration as applied without running it again:

```sh
supabase migration repair --status applied 0002
```
