-- Uji keamanan database. Memakai data karangan, dijalankan lewat jalankan.sh.
\set ON_ERROR_STOP on
\set QUIET on
\pset tuples_only on
\pset format unaligned

create schema uji;
grant usage on schema uji to anon, authenticated;

-- Perintah harus ditolak dengan kode kesalahan tertentu.
create function uji.ditolak(label text, perintah text, kode text default '42501')
returns text language plpgsql as $$
begin
  begin
    execute perintah;
  exception when others then
    if sqlstate = kode then return 'lolos  ' || label; end if;
    raise exception 'GAGAL: % (kode %, pesan %)', label, sqlstate, sqlerrm;
  end;
  raise exception 'GAGAL: % (perintah malah berhasil)', label;
end $$;

-- Perintah harus menyentuh atau mengembalikan sejumlah baris.
create function uji.baris(label text, harapan bigint, perintah text)
returns text language plpgsql as $$
declare n bigint;
begin
  execute perintah;
  get diagnostics n = row_count;
  if n <> harapan then
    raise exception 'GAGAL: % (harapan % baris, hasil %)', label, harapan, n;
  end if;
  return 'lolos  ' || label;
end $$;

set role supabase_auth_admin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('a0000000-0000-0000-0000-000000000000', 'a@contoh.test', '{"full_name":" Akun A ","role":"admin"}'),
  ('b0000000-0000-0000-0000-000000000000', 'b@contoh.test', null),
  ('c0000000-0000-0000-0000-000000000000', 'admin@contoh.test', '{}');
reset role;
update public.profiles set role = 'admin' where id = 'c0000000-0000-0000-0000-000000000000';

select uji.baris('akun baru jadi "user" walau mengaku admin', 1,
  $$select 1 from public.profiles where full_name = 'Akun A' and role = 'user'$$);

-- ===== Akun A mengisi datanya sendiri =====
set role authenticated;
set request.jwt.claims = '{"sub":"a0000000-0000-0000-0000-000000000000"}';

select uji.baris('A membuat undangan', 1, $$insert into public.invitations (user_id, slug, theme_id)
  values ('a0000000-0000-0000-0000-000000000000', 'undangan-a', 'modern-mewah')$$);
select uji.baris('A menambah acara', 1, $$insert into public.events (invitation_id, name, starts_at, is_main)
  select id, 'Akad', '2027-09-11T09:00+07', true from public.invitations$$);
select uji.baris('A menambah foto', 1, $$insert into public.gallery_items (invitation_id, image_path)
  select id, id || '/' || gen_random_uuid() || '.jpg' from public.invitations$$);
select uji.baris('A mengunggah file foto', 1, $$insert into storage.objects (bucket_id, name)
  select 'photos', id || '/' || gen_random_uuid() || '.jpg' from public.invitations$$);
select uji.baris('A memasang foto sampul', 1, $$update public.invitations set cover_path = id || '/' || gen_random_uuid() || '.jpg'$$);
select uji.baris('A menambah rekening', 1, $$insert into public.gift_accounts (invitation_id, type, holder, provider, account_number)
  select id, 'bank', 'Akun A', 'Bank Contoh', '123' from public.invitations$$);
select uji.baris('A menambah tamu', 1, $$insert into public.guests (invitation_id, name)
  select id, 'Tamu Contoh' from public.invitations$$);
select uji.baris('A mengubah isi undangan', 1, $$update public.invitations set title = 'Halo', theme_id = 'minimalis-elegan'$$);
select uji.baris('A mengubah namanya', 1, $$update public.profiles set full_name = 'Nama Baru'$$);

-- ===== Akun A mencoba curang =====
select uji.ditolak('A menerbitkan sendiri', $$update public.invitations set status = 'published'$$);
select uji.ditolak('A memperpanjang masa aktif', $$update public.invitations set expires_at = now() + interval '1 year'$$);
select uji.ditolak('A mengubah awal uji coba', $$update public.invitations set trial_started_at = now()$$);
select uji.ditolak('A membuat undangan yang langsung terbit', $$insert into public.invitations (user_id, slug, theme_id, status)
  values ('a0000000-0000-0000-0000-000000000000', 'curang', 'modern-mewah', 'published')$$);
select uji.ditolak('A membuat undangan dengan masa aktif', $$insert into public.invitations (user_id, slug, theme_id, expires_at)
  values ('a0000000-0000-0000-0000-000000000000', 'curang', 'modern-mewah', now())$$);
select uji.ditolak('A menjadikan dirinya admin', $$update public.profiles set role = 'admin'$$);
select uji.ditolak('A mengubah catatan uji coba', $$update public.profiles set trial_used_at = now()$$);
select uji.ditolak('A menghapus profilnya', $$delete from public.profiles$$);
select uji.ditolak('A membuat undangan atas nama B', $$insert into public.invitations (user_id, slug, theme_id)
  values ('b0000000-0000-0000-0000-000000000000', 'atas-nama-b', 'modern-mewah')$$);
select uji.ditolak('A memindahkan undangan ke B', $$update public.invitations set user_id = 'b0000000-0000-0000-0000-000000000000'$$);
select uji.ditolak('A mengarang RSVP', $$insert into public.rsvps (invitation_id, name, attendance)
  select id, 'Palsu', 'hadir' from public.invitations$$);
select uji.ditolak('A menambah tema', $$insert into public.themes (id, name) values ('tema-a', 'A')$$);
select uji.baris('A tidak bisa mematikan tema', 0, $$update public.themes set is_active = false$$);
select uji.ditolak('A mengosongkan tabel', $$truncate public.invitations cascade$$);
select uji.ditolak('A membaca email di auth.users', $$select * from auth.users$$);

-- ===== Aturan isi =====
select uji.ditolak('slug sistem', $$update public.invitations set slug = 'admin'$$, '23514');
select uji.ditolak('slug berhuruf besar', $$update public.invitations set slug = 'Admin'$$, '23514');
select uji.ditolak('slug dengan garis miring', $$update public.invitations set slug = 'a/b/c'$$, '23514');
select uji.ditolak('dua acara utama', $$insert into public.events (invitation_id, name, starts_at, is_main)
  select id, 'Resepsi', now(), true from public.invitations$$, '23505');
select uji.ditolak('link peta berbahaya', $$update public.events set maps_url = 'javascript:alert(1)'$$, '23514');
select uji.ditolak('bank tanpa nomor', $$insert into public.gift_accounts (invitation_id, type, holder, provider)
  select id, 'bank', 'A', 'Bank' from public.invitations$$, '23514');
select uji.ditolak('isi undangan terlalu besar', $$update public.invitations set content = jsonb_build_object('x', repeat('x', 20001))$$, '23514');

select uji.ditolak('foto dari folder undangan lain', $$update public.invitations set bride_photo_path = gen_random_uuid() || '/' || gen_random_uuid() || '.jpg'$$, '23514');
select uji.ditolak('foto dari situs lain', $$update public.gallery_items set image_path = 'https://contoh.test/x.jpg'$$, '23514');
select uji.ditolak('file dengan nama bebas', $$insert into storage.objects (bucket_id, name)
  select 'photos', id || '/x.html' from public.invitations$$);
select uji.ditolak('file di luar folder undangan', $$insert into storage.objects (bucket_id, name)
  values ('photos', gen_random_uuid() || '/' || gen_random_uuid() || '.jpg')$$);
select uji.baris('galeri diisi sampai 10 foto', 9, $$insert into public.gallery_items (invitation_id, image_path)
  select id, id || '/' || gen_random_uuid() || '.jpg' from public.invitations, generate_series(1, 9)$$);
select uji.ditolak('foto galeri ke-11', $$insert into public.gallery_items (invitation_id, image_path)
  select id, id || '/' || gen_random_uuid() || '.jpg' from public.invitations$$, '23514');
select uji.baris('file diisi sampai 30', 29, $$insert into storage.objects (bucket_id, name)
  select 'photos', id || '/' || gen_random_uuid() || '.jpg' from public.invitations, generate_series(1, 29)$$);
select uji.ditolak('file ke-31', $$insert into storage.objects (bucket_id, name)
  select 'photos', id || '/' || gen_random_uuid() || '.jpg' from public.invitations$$);

-- ===== Musik sendiri =====
select uji.baris('A mengunggah file musik', 1, $$insert into storage.objects (bucket_id, name)
  select 'music', id || '/' || gen_random_uuid() || '.mp3' from public.invitations$$);
select uji.baris('A memasang lagu sendiri', 1, $$update public.invitations set custom_music_path = id || '/' || gen_random_uuid() || '.mp3', custom_music_title = 'Lagu', music_id = null$$);
select uji.baris('waktu persetujuan tercatat', 1, 'select 1 from public.invitations where custom_music_consent_at = now() or custom_music_consent_at is not null');
select uji.ditolak('A mengubah waktu persetujuan', 'update public.invitations set custom_music_consent_at = null');
select uji.ditolak('lagu dari situs lain', $$update public.invitations set custom_music_path = 'https://contoh.test/x.mp3'$$, '23514');
select uji.ditolak('lagu tanpa judul', 'update public.invitations set custom_music_title = null', '23514');
select uji.ditolak('dua sumber musik sekaligus', 'update public.invitations set music_id = (select id from public.music_tracks limit 1)', '23514');
select uji.ditolak('file musik di luar folder undangan', $$insert into storage.objects (bucket_id, name)
  values ('music', gen_random_uuid() || '/' || gen_random_uuid() || '.mp3')$$);
select uji.baris('file musik diisi sampai 3', 2, $$insert into storage.objects (bucket_id, name)
  select 'music', id || '/' || gen_random_uuid() || '.m4a' from public.invitations, generate_series(1, 2)$$);
select uji.ditolak('file musik ke-4', $$insert into storage.objects (bucket_id, name)
  select 'music', id || '/' || gen_random_uuid() || '.mp3' from public.invitations$$);
delete from storage.objects where bucket_id = 'music';
-- Nanti, saat izin hanya untuk pengguna berbayar.
reset role;
create or replace function private.can_upload_music() returns boolean language sql stable security definer set search_path = '' as 'select false';
set role authenticated;
select uji.ditolak('tanpa izin: mengunggah musik', $$insert into storage.objects (bucket_id, name)
  select 'music', id || '/' || gen_random_uuid() || '.mp3' from public.invitations$$);
select uji.ditolak('tanpa izin: memasang lagu baru', $$update public.invitations set custom_music_path = id || '/' || gen_random_uuid() || '.mp3'$$);
select uji.baris('tanpa izin: lagu lama tetap dan undangan bisa diedit', 1, $$update public.invitations set title = 'Halo lagi' where custom_music_path is not null$$);
select uji.baris('tanpa izin: lagu lama bisa dilepas', 1, 'update public.invitations set custom_music_path = null, custom_music_title = null');

-- RSVP masuk lewat server (di Milestone 4 lewat fungsi khusus).
reset role;
insert into public.rsvps (invitation_id, guest_id, name, attendance, message)
  select invitation_id, id, name, 'hadir', 'Selamat' from public.guests;
insert into public.invitations (id, user_id, slug, theme_id)
  values ('bb000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'undangan-b', 'modern-mewah');
select uji.ditolak('RSVP memakai tamu undangan lain', $$insert into public.rsvps (invitation_id, guest_id, name, attendance)
  select 'bb000000-0000-0000-0000-000000000000', gen_random_uuid(), 'X', 'hadir'$$, '23503');
select uji.ditolak('RSVP ganda dari tamu yang sama', $$insert into public.rsvps (invitation_id, guest_id, name, attendance)
  select invitation_id, id, name, 'ragu' from public.guests$$, '23505');

set role authenticated;
select uji.baris('A menyembunyikan ucapan', 1, $$update public.rsvps set is_visible = false$$);
select uji.ditolak('A mengubah isi ucapan tamu', $$update public.rsvps set message = 'Diubah'$$);

-- ===== Akun B mengintip dan merusak data A =====
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.baris('B hanya melihat profilnya', 1, 'select * from public.profiles');
select uji.baris('B hanya melihat undangannya', 1, 'select * from public.invitations');
select uji.baris('B tidak melihat acara A', 0, 'select * from public.events');
select uji.baris('B tidak melihat galeri A', 0, 'select * from public.gallery_items');
select uji.baris('B tidak melihat file A', 0, 'select * from storage.objects');
select uji.baris('B tidak bisa menghapus file A', 0, 'delete from storage.objects');
select uji.baris('B tidak melihat rekening A', 0, 'select * from public.gift_accounts');
select uji.baris('B tidak melihat tamu A', 0, 'select * from public.guests');
select uji.baris('B tidak melihat RSVP A', 0, 'select * from public.rsvps');
select uji.baris('B tidak bisa mengubah undangan A', 0, $$update public.invitations set title = 'x' where slug = 'undangan-a'$$);
select uji.baris('B tidak bisa menghapus undangan A', 0, $$delete from public.invitations where slug = 'undangan-a'$$);
select uji.baris('B tidak bisa menghapus tamu A', 0, 'delete from public.guests');
select uji.baris('B tidak bisa menghapus RSVP A', 0, 'delete from public.rsvps');
reset role;
select id as undangan_a from public.invitations where slug = 'undangan-a' \gset
set role authenticated;
select uji.ditolak('B menambah tamu ke undangan A', format($$insert into public.guests (invitation_id, name) values (%L, 'X')$$, :'undangan_a'));
select uji.ditolak('B mengunggah ke folder A', format($$insert into storage.objects (bucket_id, name) values ('photos', %L || '/' || gen_random_uuid() || '.jpg')$$, :'undangan_a'));
select uji.ditolak('B mengunggah musik ke folder A', format($$insert into storage.objects (bucket_id, name) values ('music', %L || '/' || gen_random_uuid() || '.mp3')$$, :'undangan_a'));
select uji.ditolak('B menambah foto ke galeri A', format($$insert into public.gallery_items (invitation_id, image_path) values (%L, %1$L || '/' || gen_random_uuid() || '.jpg')$$, :'undangan_a'));
select uji.ditolak('B menambah rekening ke undangan A', format($$insert into public.gift_accounts (invitation_id, type, holder, provider, account_number) values (%L, 'bank', 'B', 'B', '1')$$, :'undangan_a'));
select uji.ditolak('B merebut slug A', $$update public.invitations set slug = 'undangan-a'$$, '23505');

-- ===== Pengunjung tanpa akun =====
set role anon;
set request.jwt.claims = '';
select uji.baris('pengunjung melihat tema aktif', 2, 'select * from public.themes');
select uji.baris('pengunjung melihat musik aktif', 1, 'select * from public.music_tracks');
select uji.ditolak('pengunjung membaca ' || t, 'select * from public.' || t)
  from unnest(array['profiles','invitations','events','gallery_items','gift_accounts','guests','rsvps']) t;
select uji.baris('pengunjung tidak bisa menelusuri file', 0, 'select * from storage.objects');
select uji.ditolak('pengunjung mengunggah file', $$insert into storage.objects (bucket_id, name) values ('photos', 'x.jpg')$$);
select uji.ditolak('pengunjung mengubah tema', $$update public.themes set name = 'x'$$);
select uji.ditolak('pengunjung memanggil fungsi private', 'select private.is_admin()');

-- ===== Admin =====
set role authenticated;
set request.jwt.claims = '{"sub":"c0000000-0000-0000-0000-000000000000"}';
select uji.baris('admin melihat semua profil', 3, 'select * from public.profiles');
select uji.baris('admin melihat semua undangan', 2, 'select * from public.invitations');
select uji.baris('admin mengaktifkan undangan', 1, $$update public.invitations set status = 'published', expires_at = now() + interval '30 days' where slug = 'undangan-a'$$);
select uji.baris('admin mematikan tema', 1, $$update public.themes set is_active = false where id = 'modern-mewah'$$);
select uji.baris('admin tidak membaca tamu pelanggan', 0, 'select * from public.guests');
select uji.baris('admin tidak membaca rekening pelanggan', 0, 'select * from public.gift_accounts');

-- ===== Fungsi server (pola "mulai uji coba" di Milestone 3) =====
reset role;
create function uji.fungsi_server() returns void language sql security definer
  as $$update public.invitations set trial_started_at = now() where slug = 'undangan-a'$$;
grant execute on function uji.fungsi_server() to authenticated;
set role authenticated;
set request.jwt.claims = '{"sub":"a0000000-0000-0000-0000-000000000000"}';
select uji.baris('fungsi server boleh mengisi kolom terkunci', 1, 'select uji.fungsi_server()');
select uji.baris('tema nonaktif tersembunyi', 1, 'select * from public.themes');
select uji.baris('A tetap bisa mengedit setelah terbit', 1, $$update public.invitations set title = 'Baru'$$);

-- ===== Uji coba 3 hari dan halaman tamu =====
reset role;
insert into public.invitations (id, user_id, slug, theme_id) values
  ('aa000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000000', 'uji-satu', 'minimalis-elegan'),
  ('aa000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000000', 'uji-dua', 'minimalis-elegan');
set role anon;
set request.jwt.claims = '';
select uji.ditolak('pengunjung memulai uji coba', $$select public.start_trial('aa000000-0000-0000-0000-000000000001')$$);
select uji.baris('draf dianggap tidak ada', 0, $$select * from public.get_invitation_route('uji-satu')$$);
select uji.baris('isi draf tidak terbaca', 0, $$select 1 where public.get_public_invitation('uji-satu') is not null$$);
set role authenticated;
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.ditolak('B menerbitkan undangan A', $$select public.start_trial('aa000000-0000-0000-0000-000000000001')$$, 'P0001');
select uji.baris('kegagalan tidak memakai jatah B', 1, $$select 1 from public.profiles where trial_used_at is null$$);
set request.jwt.claims = '{"sub":"a0000000-0000-0000-0000-000000000000"}';
select uji.baris('A memulai uji coba', 1, $$select public.start_trial('aa000000-0000-0000-0000-000000000001')$$);
select uji.baris('masa aktif tepat 72 jam', 1, $$select 1 from public.invitations where slug = 'uji-satu' and status = 'published' and expires_at = trial_started_at + interval '72 hours'$$);
select uji.ditolak('uji coba kedua di undangan lain', $$select public.start_trial('aa000000-0000-0000-0000-000000000002')$$, 'P0001');
select uji.ditolak('uji coba kedua di undangan yang sama', $$select public.start_trial('aa000000-0000-0000-0000-000000000001')$$, 'P0001');
select uji.baris('A menghapus undangan uji coba', 1, $$delete from public.invitations where slug = 'uji-satu'$$);
select uji.ditolak('uji coba lagi setelah menghapus', $$select public.start_trial('aa000000-0000-0000-0000-000000000002')$$, 'P0001');
reset role;
update public.invitations set status = 'published', expires_at = now() + interval '1 hour' where slug = 'uji-dua';
set role anon;
select uji.baris('undangan aktif terbaca', 1, $$select 1 from public.get_invitation_route('uji-dua') where is_active$$);
select uji.baris('tidak membocorkan pemilik', 0, $$select 1 where public.get_public_invitation('uji-dua')::text like '%a0000000%' or public.get_public_invitation('uji-dua') ?| array['user_id','id','status','expires_at','guests','rsvps']$$);
reset role;
update public.invitations set expires_at = now() where slug = 'uji-dua';
set role anon;
select uji.baris('masa aktif habis: isi tertutup', 0, $$select 1 where public.get_public_invitation('uji-dua') is not null$$);
select uji.baris('masa aktif habis: tidak aktif', 1, $$select 1 from public.get_invitation_route('uji-dua') where not is_active$$);
reset role;
update public.invitations set status = 'suspended', expires_at = now() + interval '1 day' where slug = 'uji-dua';
set role anon;
select uji.baris('dinonaktifkan: isi tertutup', 0, $$select 1 where public.get_public_invitation('uji-dua') is not null$$);

-- ===== RSVP tamu =====
reset role;
update public.invitations set status = 'published', expires_at = now() + interval '1 day' where slug = 'uji-dua';
set role anon;
set request.headers = '{"cf-connecting-ip":"203.0.113.1","x-forwarded-for":"9.9.9.9"}';
select uji.baris('tamu mengirim RSVP', 1, $$select public.submit_rsvp('uji-dua', repeat('a', 32), '  Budi   Santoso ', 'hadir', 2, ' Selamat ')$$);
select uji.baris('kiriman ulang tidak menggandakan', 1, $$select public.submit_rsvp('uji-dua', repeat('a', 32), 'Budi', 'tidak-hadir', 5, 'Maaf')$$);
select uji.baris('ucapan tampil sekali, versi terbaru', 1, $$select 1 from public.get_public_wishes('uji-dua') where name = 'Budi' and message = 'Maaf'$$);
select uji.ditolak('tamu membaca tabel RSVP', 'select * from public.rsvps');
select uji.ditolak('jumlah tamu 6', $$select public.submit_rsvp('uji-dua', repeat('b', 32), 'X', 'hadir', 6, '')$$, '23514');
select uji.ditolak('nama kosong', $$select public.submit_rsvp('uji-dua', repeat('b', 32), '   ', 'hadir', 1, '')$$, '23514');
select uji.ditolak('ucapan terlalu panjang', $$select public.submit_rsvp('uji-dua', repeat('b', 32), 'X', 'hadir', 1, repeat('x', 501))$$, '23514');
select uji.ditolak('kunci terlalu pendek', $$select public.submit_rsvp('uji-dua', 'a', 'X', 'hadir', 1, '')$$, '23514');
select uji.ditolak('RSVP ke alamat yang tidak ada', $$select public.submit_rsvp('tidak-ada', repeat('b', 32), 'X', 'hadir', 1, '')$$, 'P0001');
select uji.baris('18 kiriman lagi dari alamat yang sama', 18, $$select public.submit_rsvp('uji-dua', repeat('c', 32) || n, 'X', 'hadir', 1, 'Pesan ' || n) from generate_series(1, 18) n$$);
select uji.ditolak('kiriman ke-21 dalam 10 menit', $$select public.submit_rsvp('uji-dua', repeat('d', 32), 'X', 'hadir', 1, '')$$, 'P0001');
set request.headers = '{"cf-connecting-ip":"203.0.113.2"}';
select uji.baris('alamat lain tetap bisa', 1, $$select public.submit_rsvp('uji-dua', repeat('d', 32), 'X', 'ragu', 1, '')$$);
select uji.baris('tanpa ucapan tidak ikut daftar', 19, $$select * from public.get_public_wishes('uji-dua')$$);
reset role;
select uji.baris('tidak hadir dihitung 0 orang', 1, $$select 1 from public.rsvps where name = 'Budi' and guest_count = 0$$);
update public.rsvps set is_visible = false where name = 'Budi';
set role anon;
select uji.baris('ucapan tersembunyi bisa diperbarui', 1, $$select public.submit_rsvp('uji-dua', repeat('a', 32), 'Budi', 'hadir', 1, 'Muncul lagi?')$$);
select uji.baris('tetapi tetap tersembunyi', 0, $$select * from public.get_public_wishes('uji-dua') where name = 'Budi'$$);
reset role;
update private.rsvp_attempts set created_at = now() - interval '11 minutes';
set role anon;
set request.headers = '{"cf-connecting-ip":"203.0.113.1"}';
select uji.baris('setelah 10 menit boleh lagi', 1, $$select public.submit_rsvp('uji-dua', repeat('e', 32), 'X', 'hadir', 1, '')$$);
set request.headers = '';
reset role;
select uji.baris('catatan lama terhapus', 1, 'select * from private.rsvp_attempts');
update public.invitations set expires_at = now() where slug = 'uji-dua';
set role anon;
select uji.ditolak('RSVP setelah masa aktif habis', $$select public.submit_rsvp('uji-dua', repeat('f', 32), 'X', 'hadir', 1, '')$$, 'P0001');
select uji.baris('ucapan tertutup setelah masa aktif habis', 0, $$select * from public.get_public_wishes('uji-dua')$$);

-- ===== Link pribadi =====
reset role;
insert into public.guests (invitation_id, name, code)
  select id, 'Budi', 'KodeBudi' from public.invitations where slug = 'uji-dua';
insert into public.guests (invitation_id, name)
  select i.id, 'Acak' from public.invitations i, generate_series(1, 50) where slug = 'uji-dua';
select uji.baris('kode acak selalu berbeda', 1, $$select 1 from public.guests where name = 'Acak' having count(distinct code) = 50$$);
update public.invitations set expires_at = now() + interval '1 day' where slug = 'uji-dua';
set role anon;
select uji.baris('jawaban dengan kode', 1, $$select public.submit_rsvp('uji-dua', repeat('p', 32), 'Budi', 'hadir', 2, 'Satu', 'KodeBudi')$$);
select uji.baris('HP lain dengan kode sama', 1, $$select public.submit_rsvp('uji-dua', repeat('q', 32), 'Budi S', 'hadir', 3, 'Dua', 'KodeBudi')$$);
select uji.baris('kode tak dikenal tetap boleh menjawab', 1, $$select public.submit_rsvp('uji-dua', repeat('r', 32), 'Tamu', 'hadir', 1, 'Tiga', 'TidakAda')$$);
select uji.ditolak('pengunjung membaca kode tamu', 'select code from public.guests');
reset role;
select uji.baris('satu jawaban per kode', 1, $$select 1 from public.rsvps r join public.guests g on g.id = r.guest_id where g.code = 'KodeBudi' and r.guest_count = 3$$);
select uji.baris('kode tak dikenal tidak terhubung', 1, $$select 1 from public.rsvps where name = 'Tamu' and guest_id is null$$);
set role authenticated;
set request.jwt.claims = '{"sub":"a0000000-0000-0000-0000-000000000000"}';
select uji.ditolak('A mengganti kode', $$update public.guests set code = 'Diganti1'$$);

-- ===== Batas jumlah =====
reset role;
delete from public.rsvps where invitation_id = (select id from public.invitations where slug = 'uji-dua');
delete from public.invitations where user_id = 'b0000000-0000-0000-0000-000000000000';
set role authenticated;
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.baris('10 undangan boleh', 10, $$insert into public.invitations (user_id, slug, theme_id)
  select 'b0000000-0000-0000-0000-000000000000', 'batas-' || n, 'minimalis-elegan' from generate_series(1, 10) n$$);
select uji.ditolak('undangan ke-11', $$insert into public.invitations (user_id, slug, theme_id)
  values ('b0000000-0000-0000-0000-000000000000', 'batas-11', 'minimalis-elegan')$$, '23514');
select uji.baris('10 acara boleh', 10, $$insert into public.events (invitation_id, name, starts_at)
  select i.id, 'Acara', now() from public.invitations i, generate_series(1, 10) where i.slug = 'batas-1'$$);
select uji.ditolak('acara ke-11', $$insert into public.events (invitation_id, name, starts_at)
  select id, 'Acara', now() from public.invitations where slug = 'batas-1'$$, '23514');
insert into public.events (invitation_id, name, starts_at)
  select id, 'Pindahan', now() from public.invitations where slug = 'batas-2';
select uji.ditolak('acara dipindah ke undangan penuh', $$update public.events set invitation_id =
  (select id from public.invitations where slug = 'batas-1') where name = 'Pindahan'$$, '23514');
select uji.baris('10 amplop boleh', 10, $$insert into public.gift_accounts (invitation_id, type, holder, provider, account_number)
  select i.id, 'bank', 'Uji', 'Bank Contoh', '1' from public.invitations i, generate_series(1, 10) where i.slug = 'batas-1'$$);
select uji.ditolak('amplop ke-11', $$insert into public.gift_accounts (invitation_id, type, holder, provider, account_number)
  select id, 'bank', 'Uji', 'Bank Contoh', '1' from public.invitations where slug = 'batas-1'$$, '23514');

-- ===== Batas tamu =====
set role authenticated;
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.baris('1.000 tamu sekaligus', 1000, $$insert into public.guests (invitation_id, name)
  select i.id, 'Tamu ' || n from public.invitations i, generate_series(1, 1000) n where i.slug = 'batas-3'$$);
select uji.ditolak('tamu ke-1.001', $$insert into public.guests (invitation_id, name)
  select id, 'Lebih' from public.invitations where slug = 'batas-3'$$, '23514');
select uji.ditolak('tamu dipindah ke undangan lain', $$update public.guests set invitation_id =
  (select id from public.invitations where slug = 'batas-4')$$);
select uji.baris('nama tamu bisa diubah', 1, $$update public.guests set name = 'Baru', group_name = 'Kantor' where name = 'Tamu 1'$$);
select uji.baris('nomor tamu bisa diisi', 1, $$update public.guests set whatsapp_number = '6281234567890' where name = 'Baru'$$);
select uji.ditolak('nomor tamu harus angka', $$update public.guests set whatsapp_number = '0812-3456' where name = 'Baru'$$, '23514');

-- ===== Aktivasi oleh admin =====
set role authenticated;
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.ditolak('B membuka daftar admin', 'select * from public.admin_list_invitations()');
select uji.ditolak('B mengaktifkan sendiri', $$select public.admin_activate_invitation(id, null, now() + interval '1 year') from public.invitations where slug = 'batas-1'$$);
select uji.ditolak('B menonaktifkan', $$select public.admin_suspend_invitation(id) from public.invitations where slug = 'batas-1'$$);
set role anon;
set request.jwt.claims = '';
select uji.ditolak('pengunjung membuka daftar admin', 'select * from public.admin_list_invitations()');
select uji.ditolak('pengunjung membaca riwayat', 'select * from public.activation_log');
set role authenticated;
set request.jwt.claims = '{"sub":"c0000000-0000-0000-0000-000000000000"}';
select uji.baris('admin mencari lewat email pemilik', 10, $$select * from public.admin_list_invitations('B@contoh', 'draft') where slug like 'batas-%'$$);
select uji.ditolak('draf belum lengkap', $$select public.admin_activate_invitation(id, null, now() + interval '1 month') from public.invitations where slug = 'batas-1'$$, 'P0001');
update public.invitations set content = '{"bride":{"fullName":"A","nickname":"A"},"groom":{"fullName":"B","nickname":"B"}}' where slug = 'batas-1';
select uji.baris('admin mengaktifkan draf', 1, $$select public.admin_activate_invitation(id, null, now() + interval '1 month') from public.invitations where slug = 'batas-1'$$);
select uji.ditolak('tombol tertekan dua kali', $$select public.admin_activate_invitation(id, null, now() + interval '2 months') from public.invitations where slug = 'batas-1'$$, 'P0001');
select uji.ditolak('masa aktif di masa lalu', $$select public.admin_activate_invitation(id, expires_at, now() - interval '1 day') from public.invitations where slug = 'batas-1'$$, 'P0001');
select uji.baris('admin menonaktifkan', 1, $$select public.admin_suspend_invitation(id) from public.invitations where slug = 'batas-1'$$);
select uji.baris('dua perubahan tercatat atas nama admin', 2, $$select 1 from public.activation_log l join public.invitations i on i.id = l.invitation_id
  where i.slug = 'batas-1' and l.actor_id = 'c0000000-0000-0000-0000-000000000000'$$);
select uji.ditolak('admin menghapus riwayat', 'delete from public.activation_log');
select uji.baris('admin tetap tidak bisa membaca tamu', 0, 'select 1 from public.guests');

-- ===== Pengguna, tema, dan musik bawaan =====
set role authenticated;
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.ditolak('B membuka daftar pengguna', 'select * from public.admin_list_users()');
select uji.ditolak('B membuka katalog admin', 'select public.admin_list_catalog()');
select uji.ditolak('B memilih musik demo', 'select public.admin_set_demo_track((select id from public.music_tracks limit 1))');
select uji.ditolak('B mengunggah musik bawaan', $$insert into storage.objects (bucket_id, name) values ('music', 'bawaan/' || gen_random_uuid() || '.mp3')$$);
set request.jwt.claims = '{"sub":"c0000000-0000-0000-0000-000000000000"}';
select uji.baris('admin mengunggah musik bawaan', 1, $$insert into storage.objects (bucket_id, name) values ('music', 'bawaan/' || gen_random_uuid() || '.mp3')$$);
select uji.ditolak('admin mengunggah dengan nama lain', $$insert into storage.objects (bucket_id, name) values ('music', 'bawaan/lagu.mp3')$$);
select uji.baris('admin memilih musik demo', 1, 'select public.admin_set_demo_track((select id from public.music_tracks where is_active limit 1))');
select uji.baris('musik demo hanya satu', 1, 'select 1 from public.music_tracks where is_demo');
select uji.baris('admin membuka demo tema', 1, $$select public.admin_open_demo('minimalis-elegan', '{"title":"Demo","content":{"bride":{"nickname":"Contoh"}},"events":[{"name":"Akad","starts_at":"2027-09-11T02:00Z","time_zone":"Asia/Jakarta","venue":"","address":"","is_main":true,"sort_order":0}],"gifts":[]}')$$);
select uji.baris('membuka lagi tidak membuat demo kedua', 1, $$select 1 from public.theme_demos where invitation_id = public.admin_open_demo('minimalis-elegan', '{}')$$);
select uji.baris('demo tidak ikut daftar undangan admin', 0, $$select * from public.admin_list_invitations() where title = 'Demo'$$);
select uji.baris('pengunjung melihat isi demo', 1, $$select 1 where public.get_theme_demo('minimalis-elegan') #>> '{content,bride,nickname}' = 'Contoh'$$);
select uji.baris('tema tanpa demo sendiri', 1, $$select 1 where public.get_theme_demo('modern-mewah') is null$$);
select uji.baris('admin melihat semua pengguna', 3, 'select * from public.admin_list_users()');
select uji.baris('admin mencari pengguna', 1, $$select * from public.admin_list_users('ADMIN@contoh')$$);
update public.themes set is_active = false;
update public.music_tracks set is_active = false;
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.baris('B masih membaca tema tersembunyi yang ia pakai', 1, $$select 1 from public.themes where id in (select theme_id from public.invitations where slug = 'batas-1')$$);
select uji.baris('B tidak membaca musik tersembunyi yang tidak ia pakai', 0, 'select * from public.music_tracks');
set role anon;
set request.jwt.claims = '';
select uji.baris('pengunjung tidak membaca tema tersembunyi', 0, 'select * from public.themes');
select uji.ditolak('pengunjung membuka daftar pengguna', 'select * from public.admin_list_users()');

-- ===== Pembayaran =====
-- "bayar" membuat tagihan seperti server, lalu menyimpan nomornya.
reset role;
set request.jwt.claims = '';
grant usage on schema uji to service_role;
create table uji.tagihan (nama text primary key, id uuid);
grant all on uji.tagihan to service_role, authenticated;
update public.themes set is_active = true;
insert into public.invitations (id, user_id, slug, theme_id, title, content) values
  ('d1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'bayar-a', 'minimalis-elegan', 'Bayar A',
   '{"bride":{"fullName":"R","nickname":"R"},"groom":{"fullName":"B","nickname":"B"}}'),
  ('d2000000-0000-0000-0000-000000000000', 'c0000000-0000-0000-0000-000000000000', 'bayar-admin', 'minimalis-elegan', null,
   '{"bride":{"fullName":"R","nickname":"R"},"groom":{"fullName":"B","nickname":"B"}}');
insert into public.events (invitation_id, name, starts_at) values
  ('d1000000-0000-0000-0000-000000000000', 'Akad', now()), ('d2000000-0000-0000-0000-000000000000', 'Akad', now());
create function uji.bayar(nama text, undangan uuid, pembeli uuid, uji_coba boolean default false) returns uuid
language sql as $$
  insert into uji.tagihan select $1, (public.payment_start($2, $3, 49000, 6, $4, 60)).id returning id;
$$;
create function uji.id(nama text) returns uuid language sql as $$ select id from uji.tagihan t where t.nama = $1 $$;

set role authenticated;
set request.jwt.claims = '{"sub":"a0000000-0000-0000-0000-000000000000"}';
select uji.ditolak('pelanggan membuat tagihan sendiri', $$select public.payment_start('d1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 1, 6, false, 60)$$);
select uji.ditolak('pelanggan mengaku sudah lunas', $$select public.payment_settle(gen_random_uuid(), 'paid', 49000, false)$$);
select uji.ditolak('pelanggan menulis catatan pembayaran', $$insert into public.payments (invitation_title, amount, months, is_sandbox, valid_until) values ('x', 1, 6, false, now())$$);
set role anon;
select uji.ditolak('pengunjung membaca pembayaran', 'select * from public.payments');

set role service_role;
set request.jwt.claims = '';
select uji.ditolak('tagihan untuk undangan orang lain', $$select uji.bayar('x', 'd1000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000')$$, 'P0001');
select uji.ditolak('mode uji untuk pelanggan biasa', $$select uji.bayar('x', 'd1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', true)$$, 'P0001');
select uji.ditolak('server menulis pembayaran tanpa fungsi', $$update public.payments set status = 'paid'$$);
select uji.baris('tagihan dibuat', 1, $$select uji.bayar('satu', 'd1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000')$$);
select uji.baris('tombol ditekan lagi memakai tagihan yang sama', 1, $$select 1 where uji.bayar('satu-lagi', 'd1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000') = uji.id('satu')$$);
select uji.ditolak('jumlah yang dibayar kurang', $$select public.payment_settle(uji.id('satu'), 'paid', 1000, false)$$, 'P0001');
select uji.ditolak('uang uji melunasi tagihan asli', $$select public.payment_settle(uji.id('satu'), 'paid', 49000, true)$$, 'P0001');
select uji.ditolak('status tidak dikenal', $$select public.payment_settle(uji.id('satu'), 'pending', 49000, false)$$, 'P0001');
reset role;
update public.invitations set status = 'published', trial_started_at = now(), expires_at = now() + interval '2 days' where slug = 'bayar-a';
set role service_role;
select uji.baris('lunas menambah 6 bulan di atas sisa uji coba', 1, $$select 1 from public.payment_settle(uji.id('satu'), 'paid', 49000, false, 'qris', 'T1') p where p.status = 'paid' and p.applied_at is not null and abs(extract(epoch from p.active_until - (now() + interval '2 days' + interval '6 months'))) < 90000$$);
reset role;
create table uji.batas as select expires_at from public.invitations where slug = 'bayar-a';
grant select on uji.batas to service_role;
set role service_role;
select uji.baris('kabar lunas kedua diterima', 1, $$select public.payment_settle(uji.id('satu'), 'paid', 49000, false, 'qris', 'T1')$$);
select uji.baris('kabar kedaluwarsa setelah lunas diabaikan', 1, $$select 1 from public.payment_settle(uji.id('satu'), 'expired', 49000, false) p where p.status = 'paid'$$);
reset role;
select uji.baris('masa aktif tidak bertambah dua kali', 1, $$select 1 from public.invitations join uji.batas using (expires_at) where slug = 'bayar-a' and status = 'published'$$);
select uji.baris('riwayat mencatat pembayarannya satu kali', 1, $$select 1 from public.activation_log where payment_id = uji.id('satu')$$);

set role service_role;
select uji.baris('tagihan perpanjangan dibuat', 1, $$select uji.bayar('dua', 'd1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000')$$);
reset role;
update public.payments set valid_until = now() where id = uji.id('dua');
set role service_role;
select uji.baris('tagihan lewat waktu diganti yang baru', 1, $$select 1 where uji.bayar('tiga', 'd1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000') <> uji.id('dua')$$);
select uji.baris('uang yang telat masuk tetap dihitung', 1, $$select 1 from public.payment_settle(uji.id('dua'), 'paid', 49000, false) p where p.applied_at is not null$$);
select uji.baris('pengembalian dicatat', 1, $$select 1 from public.payment_settle(uji.id('dua'), 'refunded', 49000, false) p where p.status = 'refunded' and p.paid_at is not null$$);
select uji.baris('lunas setelah dikembalikan tidak dihitung lagi', 1, $$select 1 from public.payment_settle(uji.id('dua'), 'paid', 49000, false) p where p.status = 'refunded'$$);
reset role;
select uji.baris('dua pembayaran menjadi 12 bulan', 1, $$select 1 from public.invitations i, uji.batas b where slug = 'bayar-a' and i.expires_at = b.expires_at + interval '6 months'$$);
update public.invitations set status = 'suspended' where slug = 'bayar-a';
set role service_role;
select uji.baris('lunas saat dinonaktifkan: uang tercatat', 1, $$select 1 from public.payment_settle(uji.id('tiga'), 'paid', 49000, false) p where p.status = 'paid' and p.applied_at is null$$);
select uji.ditolak('undangan yang dinonaktifkan tidak bisa dibayar', $$select uji.bayar('x', 'd1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000')$$, 'P0001');
reset role;
select uji.baris('tetap dinonaktifkan walau dibayar', 1, $$select 1 from public.invitations where slug = 'bayar-a' and status = 'suspended'$$);
set role service_role;
select uji.baris('admin mencoba mode uji', 1, $$select uji.bayar('admin', 'd2000000-0000-0000-0000-000000000000', 'c0000000-0000-0000-0000-000000000000', true)$$);
select uji.baris('draf langsung terbit setelah lunas', 1, $$select 1 from public.payment_settle(uji.id('admin'), 'paid', 49000, true) p where p.active_until between now() + interval '5 months 29 days' and now() + interval '6 months'$$);

set role authenticated;
set request.jwt.claims = '{"sub":"a0000000-0000-0000-0000-000000000000"}';
select uji.baris('pelanggan melihat pembayarannya', 3, 'select * from public.payments');
set request.jwt.claims = '{"sub":"b0000000-0000-0000-0000-000000000000"}';
select uji.baris('akun lain tidak melihatnya', 0, 'select * from public.payments');
set request.jwt.claims = '{"sub":"c0000000-0000-0000-0000-000000000000"}';
select uji.baris('admin melihat semua pembayaran', 4, 'select * from public.payments');
select uji.ditolak('admin mengubah catatan pembayaran', $$update public.payments set amount = 1$$);
reset role;
delete from public.invitations where slug = 'bayar-a';
select uji.baris('undangan dihapus, catatan uangnya tetap ada', 3, $$select 1 from public.payments where invitation_id is null and invitation_title = 'Bayar A'$$);

-- ===== Pagar menyeluruh =====
reset role;
select uji.baris('semua tabel public memakai RLS', 0,
  $$select 1 from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity$$);
delete from public.guests;
select uji.baris('tamu dihapus, RSVP tetap ada', 1, 'select 1 from public.rsvps where guest_id is null');
delete from auth.users;
select uji.baris('hapus akun ikut menghapus datanya', 0, 'select 1 from public.invitations union all select 1 from public.rsvps');
