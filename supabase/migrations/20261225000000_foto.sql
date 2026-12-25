-- Foto undangan: tempat penyimpanan, hak akses, dan batas jumlah.
--
-- Alamat file selalu "<id undangan>/<id acak>.jpg". Siapa pun yang tahu
-- alamatnya bisa melihat fotonya, tetapi daftar foto tidak bisa ditelusuri.

begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, array['image/jpeg']);

create function private.is_photo_path(path text, invitation_id uuid)
returns boolean
language sql immutable set search_path = ''
as $$
  select path ~ (
    '^' || invitation_id::text
    || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );
$$;

-- ---------------------------------------------------------------------------
-- Kolom foto. Hanya boleh menunjuk file di folder undangannya sendiri.
-- ---------------------------------------------------------------------------

alter table public.invitations
  add column bride_photo_path text,
  add column groom_photo_path text,
  add constraint invitations_photo_paths check (
    private.is_photo_path(cover_path, id)
    and private.is_photo_path(bride_photo_path, id)
    and private.is_photo_path(groom_photo_path, id)
  );
grant insert (bride_photo_path, groom_photo_path),
  update (bride_photo_path, groom_photo_path)
on public.invitations to authenticated;

alter table public.gallery_items
  add constraint gallery_items_photo_path check (
    private.is_photo_path(image_path, invitation_id)
  );

-- ---------------------------------------------------------------------------
-- Galeri maksimal 10 foto per undangan
-- ---------------------------------------------------------------------------

create function private.guard_gallery_count() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Undangan dikunci dulu, supaya dua unggahan bersamaan tetap terhitung.
  perform 1 from public.invitations where id = new.invitation_id
    for no key update;
  if (
    select count(*) from public.gallery_items
    where invitation_id = new.invitation_id
  ) > 10 then
    raise exception 'Galeri sudah berisi 10 foto'
      using errcode = 'check_violation', constraint = 'gallery_items_max_count';
  end if;
  return null;
end;
$$;

-- Sesudah (after), supaya hak akses diperiksa lebih dulu.
create trigger guard_gallery_count
  after insert or update of invitation_id on public.gallery_items
  for each row execute function private.guard_gallery_count();

-- ---------------------------------------------------------------------------
-- Hak akses file. Mengubah file tidak diizinkan: foto baru selalu file baru.
-- ---------------------------------------------------------------------------

-- Alamat file diawali id undangan milik akun yang sedang masuk.
create function private.owns_photo(path text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.invitations
    where user_id = (select auth.uid()) and private.is_photo_path(path, id)
  );
$$;

-- Undangan memakai paling banyak 13 file (sampul, 2 mempelai, 10 galeri).
-- Sisanya cadangan untuk foto yang sedang diganti.
create function private.has_photo_space(path text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select count(*) < 30 from storage.objects
  where bucket_id = 'photos'
    and name like split_part(path, '/', 1) || '/%';
$$;

revoke all on function
  private.is_photo_path(text, uuid), private.guard_gallery_count(),
  private.owns_photo(text), private.has_photo_space(text)
from public;
grant execute on function
  private.is_photo_path(text, uuid), private.owns_photo(text),
  private.has_photo_space(text)
to authenticated;

create policy "Lihat file foto undangan sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos' and private.owns_photo(name));
create policy "Unggah foto undangan sendiri" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos'
    and private.owns_photo(name)
    and private.has_photo_space(name)
  );
create policy "Hapus foto undangan sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and private.owns_photo(name));

commit;
