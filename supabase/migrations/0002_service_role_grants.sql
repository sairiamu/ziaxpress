-- These server-only grants let verified auth flows maintain profile rows and let
-- privileged server checks read admin membership. RLS remains enabled; no client
-- role receives write access to seller_profiles or platform_admins.
grant usage on schema public to service_role;
grant select, insert, update on public.profiles to service_role;
grant select, insert, update on public.seller_profiles to service_role;
grant select on public.platform_admins to service_role;

-- Backfill accounts created before the profiles trigger was installed.
insert into public.profiles (id, full_name)
select id, coalesce(raw_user_meta_data->>'full_name','')
from auth.users
on conflict (id) do nothing;
