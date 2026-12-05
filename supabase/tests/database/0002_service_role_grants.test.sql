begin;

select plan(20);

select ok(has_schema_privilege('service_role', 'public', 'USAGE'), 'service_role can use public schema');
select ok(has_table_privilege('service_role', 'public.profiles', 'SELECT'), 'service_role can select profiles');
select ok(has_table_privilege('service_role', 'public.profiles', 'INSERT'), 'service_role can insert profiles');
select ok(has_table_privilege('service_role', 'public.profiles', 'UPDATE'), 'service_role can update profiles');
select ok(has_table_privilege('service_role', 'public.seller_profiles', 'SELECT'), 'service_role can select seller profiles');
select ok(has_table_privilege('service_role', 'public.seller_profiles', 'INSERT'), 'service_role can insert seller profiles');
select ok(has_table_privilege('service_role', 'public.seller_profiles', 'UPDATE'), 'service_role can update seller profiles');
select ok(has_table_privilege('service_role', 'public.platform_admins', 'SELECT'), 'service_role can select platform admins');

select ok(not has_table_privilege('anon', 'public.seller_profiles', 'INSERT'), 'anon cannot insert seller profiles');
select ok(not has_table_privilege('anon', 'public.seller_profiles', 'UPDATE'), 'anon cannot update seller profiles');
select ok(not has_table_privilege('anon', 'public.seller_profiles', 'DELETE'), 'anon cannot delete seller profiles');
select ok(not has_table_privilege('authenticated', 'public.seller_profiles', 'INSERT'), 'authenticated cannot insert seller profiles');
select ok(not has_table_privilege('authenticated', 'public.seller_profiles', 'UPDATE'), 'authenticated cannot update seller profiles');
select ok(not has_table_privilege('authenticated', 'public.seller_profiles', 'DELETE'), 'authenticated cannot delete seller profiles');

select ok(not has_table_privilege('anon', 'public.platform_admins', 'INSERT'), 'anon cannot insert platform admins');
select ok(not has_table_privilege('anon', 'public.platform_admins', 'UPDATE'), 'anon cannot update platform admins');
select ok(not has_table_privilege('anon', 'public.platform_admins', 'DELETE'), 'anon cannot delete platform admins');
select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'INSERT'), 'authenticated cannot insert platform admins');
select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'UPDATE'), 'authenticated cannot update platform admins');
select ok(not has_table_privilege('authenticated', 'public.platform_admins', 'DELETE'), 'authenticated cannot delete platform admins');

select * from finish();
rollback;
