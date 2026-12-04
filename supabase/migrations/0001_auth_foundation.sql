create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  locale text not null default 'sw' check (locale in ('sw', 'en')),
  created_at timestamptz not null default now()
);

create table if not exists public.seller_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'none' check (status in ('none', 'pending', 'approved', 'rejected', 'suspended')),
  status_changed_at timestamptz not null default now()
);

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  granted_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.platform_admins enable row level security;

revoke all on public.profiles, public.seller_profiles, public.platform_admins from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, locale) on public.profiles to authenticated;
grant select on public.seller_profiles to authenticated;

drop policy if exists "Profiles: owner can read own profile" on public.profiles;
create policy "Profiles: owner can read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
comment on policy "Profiles: owner can read own profile" on public.profiles is 'Only the authenticated profile owner can read this row.';

drop policy if exists "Profiles: owner can update own editable fields" on public.profiles;
create policy "Profiles: owner can update own editable fields"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
comment on policy "Profiles: owner can update own editable fields" on public.profiles is 'Owner updates are restricted to full_name and locale by column grants.';

drop policy if exists "Seller profiles: owner can read own status" on public.seller_profiles;
create policy "Seller profiles: owner can read own status"
  on public.seller_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
comment on policy "Seller profiles: owner can read own status" on public.seller_profiles is 'Seller applicants can read only their own status; no client write policy exists.';

-- No platform_admins client policies are defined; RLS therefore denies all client access.

-- SECURITY DEFINER is limited to creating a profile for the just-created auth user.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
