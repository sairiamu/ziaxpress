begin;

select plan(20);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'profiles has row level security enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.seller_profiles'::regclass),
  'seller_profiles has row level security enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.platform_admins'::regclass),
  'platform_admins has row level security enabled'
);

select ok(exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'profiles'
    and policyname = 'Profiles: owner can read own profile' and cmd = 'SELECT'
), 'profiles has an owner-only select policy');
select ok(exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'profiles'
    and policyname = 'Profiles: owner can update own editable fields' and cmd = 'UPDATE'
), 'profiles has an owner-only update policy');
select ok(exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'seller_profiles'
    and policyname = 'Seller profiles: owner can read own status' and cmd = 'SELECT'
), 'seller_profiles has an owner-only select policy');
select ok(not exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'platform_admins'
), 'platform_admins has no client policies');

select ok(has_table_privilege('authenticated', 'public.profiles', 'SELECT'), 'authenticated can select profiles');
select ok(has_column_privilege('authenticated', 'public.profiles', 'full_name', 'UPDATE'), 'authenticated can update profile full_name');
select ok(has_column_privilege('authenticated', 'public.profiles', 'locale', 'UPDATE'), 'authenticated can update profile locale');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'id', 'UPDATE'), 'authenticated cannot update profile id');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'created_at', 'UPDATE'), 'authenticated cannot update profile created_at');

select ok(has_table_privilege('authenticated', 'public.seller_profiles', 'SELECT'), 'authenticated can select seller profiles');
select ok(not has_table_privilege('authenticated', 'public.seller_profiles', 'INSERT'), 'authenticated cannot insert seller profiles');
select ok(not has_table_privilege('authenticated', 'public.seller_profiles', 'UPDATE'), 'authenticated cannot update seller profiles');
select ok(not has_table_privilege('authenticated', 'public.seller_profiles', 'DELETE'), 'authenticated cannot delete seller profiles');

select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'SELECT'), 'authenticated cannot select platform admins');
select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'INSERT'), 'authenticated cannot insert platform admins');
select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'UPDATE'), 'authenticated cannot update platform admins');
select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'DELETE'), 'authenticated cannot delete platform admins');

select * from finish();
rollback;
