-- Seller enrollment is performed after server-side email verification using the admin client.
-- Preserve owner-only reads through RLS; grant service_role only the table access the helper needs.
grant select, insert, update on table public.seller_profiles to service_role;
