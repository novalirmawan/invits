-- Musik unggahan pelanggan: tempat penyimpanan, hak akses, dan izin paket.
--
-- Satu undangan memakai satu lagu: musik bawaan ATAU lagu unggahan.

begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music', 'music', true, 10485760, array['audio/mpeg', 'audio/mp4']);

create function private.is_music_path(path text, invitation_id uuid)
returns boolean
language sql immutable set search_path = ''
as $$
  select path ~ (
    '^' || invitation_id::text
    || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|m4a)$'
  );
$$;

-- SATU-SATUNYA tempat izin unggah musik diatur. Sekarang semua akun boleh.
-- Saat paket berbayar dibuat, ganti isinya jadi pemeriksaan paket akun ini.
-- Lagu yang sudah terpasang tetap berbunyi walau izinnya dicabut.
create function private.can_upload_music() returns boolean
language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) is not null;
$$;

alter table public.invitations
  add column custom_music_path text,
  add column custom_music_title text
    check (char_length(custom_music_title) between 1 and 100),
  -- Kapan pelanggan menyatakan berhak memakai lagunya. Diisi database.
  add column custom_music_consent_at timestamptz,
  add constraint invitations_custom_music check (
    case
      when custom_music_path is null then custom_music_title is null
      else
        private.is_music_path(custom_music_path, id)
        and custom_music_title is not null
        and music_id is null
    end
  );
grant update (custom_music_path, custom_music_title)
on public.invitations to authenticated;

-- Bukan "security definer", dengan alasan yang sama seperti guard_invitation.
create function private.guard_custom_music() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.custom_music_path is null then
    new.custom_music_consent_at := null;
  elsif new.custom_music_path is distinct from old.custom_music_path then
    if current_user in ('anon', 'authenticated')
      and not private.can_upload_music()
    then
      raise exception 'Akun ini belum boleh mengunggah musik'
        using errcode = 'insufficient_privilege';
    end if;
    new.custom_music_consent_at := now();
  end if;
  return new;
end;
$$;

create trigger guard_custom_music before update on public.invitations
  for each row execute function private.guard_custom_music();

create function private.owns_music(path text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.invitations
    where user_id = (select auth.uid()) and private.is_music_path(path, id)
  );
$$;

-- Lagu yang dipakai, ditambah cadangan untuk lagu yang sedang diganti.
create function private.has_music_space(path text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select count(*) < 3 from storage.objects
  where bucket_id = 'music'
    and name like split_part(path, '/', 1) || '/%';
$$;

revoke all on function
  private.is_music_path(text, uuid), private.can_upload_music(),
  private.guard_custom_music(), private.owns_music(text),
  private.has_music_space(text)
from public;
grant execute on function
  private.is_music_path(text, uuid), private.can_upload_music(),
  private.owns_music(text), private.has_music_space(text)
to authenticated;

create policy "Lihat file musik undangan sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'music' and private.owns_music(name));
create policy "Unggah musik undangan sendiri" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'music'
    and private.can_upload_music()
    and private.owns_music(name)
    and private.has_music_space(name)
  );
create policy "Hapus musik undangan sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'music' and private.owns_music(name));

commit;
