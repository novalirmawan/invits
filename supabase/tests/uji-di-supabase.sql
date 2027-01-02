-- Pemeriksaan keamanan untuk SQL Editor Supabase.
--
-- Memakai dua akun yang sudah ada, lalu bertindak sebagai masing-masing akun.
-- Semua perubahan dibatalkan otomatis, jadi aman dijalankan kapan saja dan
-- tidak meninggalkan data. Hasilnya berupa tabel: baris pertama harus
-- "SEMUA LOLOS".

do $uji$
declare
  a uuid;
  b uuid;
  inv uuid := gen_random_uuid();
  hasil jsonb := '[]';
  langkah record;
  jumlah bigint;
  dapat text;
begin
  select id into a from public.profiles order by created_at, id limit 1;
  select id into b from public.profiles order by created_at, id offset 1 limit 1;
  if b is null then
    raise exception 'Butuh dua akun. Buat akun kedua dulu di Authentication, Users.';
  end if;

  begin
    -- Persiapan: kedua akun dianggap pelanggan biasa, dan A punya undangan.
    -- A sempat dijadikan admin, supaya batas 10 undangan tidak menghalangi.
    update public.profiles set role = 'admin' where id = a;
    insert into public.invitations (id, user_id, slug, theme_id)
      values (inv, a, 'uji-' || left(inv::text, 8), 'minimalis-elegan');
    update public.profiles set role = 'user', trial_used_at = null where id in (a, b);
    insert into public.events (invitation_id, name, starts_at) values (inv, 'Uji', now());
    insert into public.gallery_items (invitation_id, image_path) values (inv, inv || '/' || gen_random_uuid() || '.jpg');
    insert into public.gift_accounts (invitation_id, type, holder, provider, account_number)
      values (inv, 'bank', 'Uji', 'Bank Contoh', '1');
    insert into public.guests (invitation_id, name, code) values (inv, 'Tamu Uji', 'KodeUji1');
    insert into public.rsvps (invitation_id, name, attendance) values (inv, 'Tamu Uji', 'hadir');

    -- harapan: jumlah baris, atau 'ditolak'.
    for langkah in
      select * from (values
        (1, 'A', 'Akun A melihat undangannya sendiri', '1', 'select 1 from public.invitations where id = $1'),
        (2, 'A', 'Akun A melihat tamunya sendiri', '1', 'select 1 from public.guests where invitation_id = $1'),
        (3, 'A', 'Akun A mengubah judul undangannya', '1', 'update public.invitations set title = ''Uji'' where id = $1'),
        (4, 'B', 'Akun B melihat undangan A', '0', 'select 1 from public.invitations where id = $1'),
        (5, 'B', 'Akun B melihat acara A', '0', 'select 1 from public.events where invitation_id = $1'),
        (6, 'B', 'Akun B melihat galeri A', '0', 'select 1 from public.gallery_items where invitation_id = $1'),
        (7, 'B', 'Akun B melihat rekening A', '0', 'select 1 from public.gift_accounts where invitation_id = $1'),
        (8, 'B', 'Akun B melihat tamu A', '0', 'select 1 from public.guests where invitation_id = $1'),
        (9, 'B', 'Akun B melihat RSVP A', '0', 'select 1 from public.rsvps where invitation_id = $1'),
        (10, 'B', 'Akun B melihat profil A', '0', 'select 1 from public.profiles where id = $2'),
        (11, 'B', 'Akun B mengubah undangan A', '0', 'update public.invitations set title = ''Diubah'' where id = $1'),
        (12, 'B', 'Akun B menghapus undangan A', '0', 'delete from public.invitations where id = $1'),
        (13, 'B', 'Akun B menambah tamu ke undangan A', 'ditolak', 'insert into public.guests (invitation_id, name) values ($1, ''X'')'),
        (14, 'A', 'Akun A menerbitkan undangan sendiri', 'ditolak', 'update public.invitations set status = ''published'' where id = $1'),
        (15, 'A', 'Akun A memperpanjang masa aktif', 'ditolak', 'update public.invitations set expires_at = now() + interval ''1 year'' where id = $1'),
        (16, 'A', 'Akun A mengubah awal uji coba', 'ditolak', 'update public.invitations set trial_started_at = now() where id = $1'),
        (17, 'A', 'Akun A menjadikan dirinya admin', 'ditolak', 'update public.profiles set role = ''admin'' where id = $2'),
        (18, 'A', 'Akun A mengubah catatan uji coba', 'ditolak', 'update public.profiles set trial_used_at = now() where id = $2'),
        (19, '-', 'Tanpa akun: melihat undangan', 'ditolak', 'select 1 from public.invitations'),
        (20, '-', 'Tanpa akun: melihat tamu', 'ditolak', 'select 1 from public.guests'),
        (21, '-', 'Tanpa akun: melihat rekening', 'ditolak', 'select 1 from public.gift_accounts'),
        (22, '-', 'Tanpa akun: melihat profil', 'ditolak', 'select 1 from public.profiles'),
        (23, 'A', 'Akun A mengunggah foto undangannya', '1', 'insert into storage.objects (bucket_id, name) values (''photos'', $1 || ''/'' || gen_random_uuid() || ''.jpg'')'),
        (24, 'B', 'Akun B melihat file foto A', '0', 'select 1 from storage.objects where name like $1 || ''/%'''),
        (25, 'B', 'Akun B mengunggah ke folder A', 'ditolak', 'insert into storage.objects (bucket_id, name) values (''photos'', $1 || ''/'' || gen_random_uuid() || ''.jpg'')'),
        (26, '-', 'Tanpa akun: mengunggah foto', 'ditolak', 'insert into storage.objects (bucket_id, name) values (''photos'', $1 || ''/'' || gen_random_uuid() || ''.jpg'')'),
        (27, 'A', 'Akun A mengunggah musik undangannya', '1', 'insert into storage.objects (bucket_id, name) values (''music'', $1 || ''/'' || gen_random_uuid() || ''.mp3'')'),
        (28, 'B', 'Akun B mengunggah musik ke folder A', 'ditolak', 'insert into storage.objects (bucket_id, name) values (''music'', $1 || ''/'' || gen_random_uuid() || ''.mp3'')'),
        (29, '-', 'Tanpa akun: mengunggah musik', 'ditolak', 'insert into storage.objects (bucket_id, name) values (''music'', $1 || ''/'' || gen_random_uuid() || ''.mp3'')'),
        (30, 'B', 'Akun B menerbitkan undangan A', 'Undangan tidak ditemukan atau bukan draf', 'select public.start_trial($1)'),
        (31, 'A', 'Akun A memulai uji coba', '1', 'select public.start_trial($1)'),
        (32, 'A', 'Akun A memulai uji coba kedua', 'Uji coba sudah pernah dipakai', 'select public.start_trial($1)'),
        (33, '-', 'Tanpa akun: memulai uji coba', 'ditolak', 'select public.start_trial($1)'),
        (36, '-', 'Tanpa akun: mengirim RSVP ke undangan aktif', '1', 'select public.submit_rsvp(''uji-'' || left($1::text, 8), repeat(''k'', 32), ''Tamu'', ''hadir'', 1, ''Selamat'')'),
        (37, '-', 'Tanpa akun: membaca ucapan yang tampil', '1', 'select * from public.get_public_wishes(''uji-'' || left($1::text, 8))'),
        (38, '-', 'Tanpa akun: menjawab lewat link pribadi', '1', 'select public.submit_rsvp(''uji-'' || left($1::text, 8), repeat(''m'', 32), ''Tamu'', ''hadir'', 2, '''', ''KodeUji1'')'),
        (39, '-', 'Tanpa akun: menjawab lagi dari HP lain', '1', 'select public.submit_rsvp(''uji-'' || left($1::text, 8), repeat(''n'', 32), ''Tamu'', ''ragu'', 1, '''', ''KodeUji1'')'),
        (40, 'A', 'Dua jawaban itu tercatat satu', '1', 'select 1 from public.rsvps where invitation_id = $1 and guest_id is not null'),
        (41, 'B', 'Akun B mengubah tamu A', '0', 'update public.guests set name = ''X'' where invitation_id = $1'),
        (42, 'B', 'Akun B menyembunyikan ucapan A', '0', 'update public.rsvps set is_visible = false where invitation_id = $1'),
        (43, 'B', 'Akun B menghapus RSVP A', '0', 'delete from public.rsvps where invitation_id = $1'),
        (44, 'A', 'Akun A mengganti kode tamu', 'ditolak', 'update public.guests set code = ''Diganti1'' where invitation_id = $1'),
        (45, '-', 'Tanpa akun: membaca RSVP', 'ditolak', 'select 1 from public.rsvps'),
        (46, 'A', 'Akun A membuka daftar admin', 'ditolak', 'select * from public.admin_list_invitations()'),
        (47, 'A', 'Akun A mengaktifkan lewat fungsi admin', 'ditolak', 'select public.admin_activate_invitation($1, null, now() + interval ''1 year'')'),
        (48, 'B', 'Akun B menonaktifkan undangan A', 'ditolak', 'select public.admin_suspend_invitation($1)'),
        (49, 'A', 'Akun A membaca riwayat aktivasi', '0', 'select 1 from public.activation_log where invitation_id = $1'),
        (50, 'A', 'Akun A menulis riwayat aktivasi', 'ditolak', 'delete from public.activation_log where invitation_id = $1'),
        (51, '-', 'Tanpa akun: membuka daftar admin', 'ditolak', 'select * from public.admin_list_invitations()'),
        (52, 'A', 'Akun A membuka daftar pengguna', 'ditolak', 'select * from public.admin_list_users()'),
        (53, 'A', 'Akun A membuka katalog admin', 'ditolak', 'select public.admin_list_catalog()'),
        (54, 'A', 'Akun A menambah musik bawaan', 'ditolak', 'insert into public.music_tracks (title, url) values (''x'', ''/x.mp3'')'),
        (55, 'A', 'Akun A menyembunyikan musik', '0', 'update public.music_tracks set is_active = false'),
        (56, 'A', 'Akun A menghapus tema', '0', 'delete from public.themes'),
        (57, 'A', 'Akun A mengunggah file musik bawaan', 'ditolak', 'insert into storage.objects (bucket_id, name) values (''music'', ''bawaan/'' || gen_random_uuid() || ''.mp3'')'),
        (58, '-', 'Tanpa akun: membuka daftar pengguna', 'ditolak', 'select * from public.admin_list_users()'),
        (59, 'A', 'Akun A memilih musik demo', 'ditolak', 'select public.admin_set_demo_track(gen_random_uuid())'),
        (60, 'A', 'Akun A membuka editor demo tema', 'ditolak', 'select public.admin_open_demo(''minimalis-elegan'', ''{}'')'),
        (61, 'A', 'Akun A mengganti demo tema', 'ditolak', 'insert into public.theme_demos (theme_id, invitation_id) values (''modern-mewah'', $1)'),
        (62, 'A', 'Akun A membaca daftar demo tema', '0', 'select 1 from public.theme_demos'),
        (63, '-', 'Tanpa akun: membuka editor demo tema', 'ditolak', 'select public.admin_open_demo(''minimalis-elegan'', ''{}'')'),
        (64, 'A', 'Akun A mengisi nomor tamunya', '1', 'update public.guests set whatsapp_number = ''6281234567890'' where invitation_id = $1'),
        (65, 'B', 'Akun B membaca nomor tamu A', '0', 'select whatsapp_number from public.guests where invitation_id = $1'),
        (66, 'B', 'Akun B mengganti nomor tamu A', '0', 'update public.guests set whatsapp_number = ''6281234567899'' where invitation_id = $1'),
        (67, '-', 'Tanpa akun: membaca nomor tamu', 'ditolak', 'select whatsapp_number from public.guests'),
        (68, 'A', 'Akun A membuat tagihan sendiri', 'ditolak', 'select public.payment_start($1, $2, 1, 6, false, 60)'),
        (69, 'A', 'Akun A mengaku sudah lunas', 'ditolak', 'select public.payment_settle($1, ''paid'', 49000, false)'),
        (70, 'A', 'Akun A mengubah catatan pembayaran', 'ditolak', 'update public.payments set status = ''paid'''),
        (71, '-', 'Tanpa akun: membaca pembayaran', 'ditolak', 'select 1 from public.payments')
      ) as daftar (nomor, pelaku, nama, harapan, perintah)
      order by nomor
    loop
      perform set_config('request.jwt.claims', case langkah.pelaku
        when 'A' then json_build_object('sub', a, 'role', 'authenticated')::text
        when 'B' then json_build_object('sub', b, 'role', 'authenticated')::text
        else '' end, true);
      perform set_config('role',
        case langkah.pelaku when '-' then 'anon' else 'authenticated' end, true);
      begin
        execute langkah.perintah using inv, a;
        get diagnostics jumlah = row_count;
        dapat := jumlah::text;
      exception
        when insufficient_privilege then dapat := 'ditolak';
        when others then dapat := sqlerrm;
      end;
      perform set_config('role', 'none', true);
      hasil := hasil || jsonb_build_object('nomor', langkah.nomor,
        'nama', langkah.nama, 'lolos', dapat = langkah.harapan,
        'harapan', langkah.harapan, 'dapat', dapat);
    end loop;

    -- Batalkan semua perubahan di atas. Isi variabel "hasil" tetap ada.
    raise exception using errcode = 'UJI00';
  exception
    when sqlstate 'UJI00' then null;
  end;

  select count(*) into jumlah from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
      and not relrowsecurity;
  hasil := hasil || jsonb_build_object('nomor', 34,
    'nama', 'Tabel tanpa Row Level Security', 'lolos', jumlah = 0,
    'harapan', '0', 'dapat', jumlah::text);

  select count(*) into jumlah from public.invitations where id = inv;
  hasil := hasil || jsonb_build_object('nomor', 35,
    'nama', 'Sisa data uji', 'lolos', jumlah = 0,
    'harapan', '0', 'dapat', jumlah::text);

  perform set_config('uji.hasil', hasil::text, false);
end
$uji$;

with hasil as (
  select * from jsonb_to_recordset(current_setting('uji.hasil')::jsonb)
    as h (nomor int, nama text, lolos boolean, harapan text, dapat text)
)
select status, pemeriksaan, harapan, dapat from (
  select 0 as urutan,
    case when bool_and(lolos) then 'SEMUA LOLOS' else 'ADA MASALAH' end as status,
    count(*) filter (where lolos) || ' dari ' || count(*) || ' pemeriksaan lolos' as pemeriksaan,
    '' as harapan, '' as dapat
  from hasil
  union all
  select nomor, case when lolos then 'lolos' else 'GAGAL' end, nama, harapan, dapat
  from hasil
) t
order by urutan;
