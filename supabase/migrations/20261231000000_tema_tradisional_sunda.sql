-- Tema baru: Tradisional Sunda.
-- Awalnya disembunyikan. Admin menampilkannya lewat halaman admin, bagian
-- "Tema & musik", supaya halaman depan ikut diperbarui saat itu juga.

begin;

insert into public.themes (id, name, is_active)
values ('tradisional-sunda', 'Tradisional Sunda', false)
on conflict (id) do nothing;

commit;
