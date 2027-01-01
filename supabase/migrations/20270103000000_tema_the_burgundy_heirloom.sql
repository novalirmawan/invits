-- Tema baru: The Burgundy Heirloom.
-- Awalnya disembunyikan. Admin menampilkannya lewat halaman admin, bagian
-- "Tema & musik", supaya halaman depan ikut diperbarui saat itu juga.

begin;

insert into public.themes (id, name, is_active)
values ('the-burgundy-heirloom', 'The Burgundy Heirloom', false)
on conflict (id) do nothing;

commit;
