-- Tema baru: Old Money Romance.
-- Awalnya disembunyikan. Admin menampilkannya lewat halaman admin, bagian
-- "Tema & musik", supaya halaman depan ikut diperbarui saat itu juga.

begin;

insert into public.themes (id, name, is_active)
values ('old-money-romance', 'Old Money Romance', false)
on conflict (id) do nothing;

commit;
