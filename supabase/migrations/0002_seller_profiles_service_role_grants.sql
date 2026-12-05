-- Seller enrollment is performed after server-side email verification using the admin client.
-- Preserve owner-only reads through RLS; grant service_role only the table access the helper needs.
grant select, insert, update on table public.seller_profiles to service_role;

-- Older auth users may predate the profile trigger; create only their missing base profile.
insert into public.profiles (id, full_name)
select
  users.id,
  coalesce(users.raw_user_meta_data ->> 'full_name', '')
from auth.users as users
on conflict (id) do nothing;
