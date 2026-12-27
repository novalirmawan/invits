-- Tiruan bagian Supabase yang dipakai migrasi, HANYA untuk uji di komputer
-- pengembang. Jangan dijalankan di Supabase.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
-- Layanan akun Supabase memakai peran ini, yang tidak punya hak di "public".
create role supabase_auth_admin nologin;
create schema auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  raw_user_meta_data jsonb,
  email_confirmed_at timestamptz
);
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
$$;
grant usage on schema auth to supabase_auth_admin;
grant all on auth.users to supabase_auth_admin;
grant usage on schema auth, public to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
create schema storage;
create table storage.buckets (
  id text primary key, name text, public boolean, file_size_limit bigint,
  allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name text,
  unique (bucket_id, name)
);
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.objects, storage.buckets to anon, authenticated, service_role;
-- Supabase memberi hak penuh secara bawaan. Migrasi harus mencabutnya.
alter default privileges in schema public
  grant all on tables to anon, authenticated, service_role;
