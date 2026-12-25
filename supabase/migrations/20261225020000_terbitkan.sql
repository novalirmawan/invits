-- Terbitkan undangan: uji coba 3 hari dan pembacaan untuk tamu.
--
-- Tabel undangan tetap tertutup bagi pengunjung. Mereka hanya bisa meminta satu
-- undangan lewat alamatnya, dan hanya selama undangan itu aktif.

begin;

-- ---------------------------------------------------------------------------
-- Mulai uji coba: tepat 3 hari, 1 kali per akun. Satu-satunya jalan bagi
-- pelanggan untuk mengubah status undangan.
-- ---------------------------------------------------------------------------

create function public.start_trial(target uuid) returns timestamptz
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  used_at timestamptz;
  ends_at timestamptz := now() + interval '72 hours';
begin
  if caller is null then
    raise exception 'Belum masuk' using errcode = 'insufficient_privilege';
  end if;

  -- Profil dikunci, supaya dua permintaan bersamaan tidak lolos keduanya.
  select trial_used_at into used_at
    from public.profiles where id = caller for update;
  if not found or used_at is not null then
    raise exception 'Uji coba sudah pernah dipakai'
      using errcode = 'P0001', hint = 'trial_used';
  end if;

  update public.invitations
    set status = 'published', trial_started_at = now(), expires_at = ends_at
    where id = target and user_id = caller and status = 'draft';
  if not found then
    raise exception 'Undangan tidak ditemukan atau bukan draf'
      using errcode = 'P0001', hint = 'not_draft';
  end if;

  update public.profiles set trial_used_at = now() where id = caller;
  return ends_at;
end;
$$;

-- ---------------------------------------------------------------------------
-- Pembacaan untuk tamu
-- ---------------------------------------------------------------------------

-- Tema dan status sebuah alamat, untuk memilih halaman yang ditampilkan.
-- Kosong berarti tidak ada, termasuk draf.
create function public.get_invitation_route(target_slug text)
returns table (theme_id text, is_active boolean)
language sql stable security definer set search_path = ''
as $$
  select i.theme_id, i.status = 'published' and coalesce(i.expires_at > now(), false)
  from public.invitations i
  where i.slug = target_slug and i.status <> 'draft';
$$;

-- Isi undangan yang sedang aktif. Pemilik, daftar tamu, dan masa aktif sengaja
-- tidak ikut. Setiap kolom ditulis satu per satu supaya tidak ada yang bocor.
create function public.get_public_invitation(target_slug text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'theme_id', i.theme_id,
    'content', i.content,
    'cover', i.cover_path,
    'bride', i.bride_photo_path,
    'groom', i.groom_photo_path,
    'custom_music_path', i.custom_music_path,
    'custom_music_title', i.custom_music_title,
    'music', (
      select jsonb_build_object('title', m.title, 'url', m.url)
      from public.music_tracks m where m.id = i.music_id and m.is_active
    ),
    'events', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', e.id, 'name', e.name, 'starts_at', e.starts_at,
        'ends_at', e.ends_at, 'time_zone', e.time_zone, 'venue', e.venue,
        'address', e.address, 'maps_url', e.maps_url, 'is_main', e.is_main
      ) order by e.starts_at, e.sort_order), '[]')
      from public.events e where e.invitation_id = i.id
    ),
    'gallery', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', g.id, 'path', g.image_path, 'caption', g.caption
      ) order by g.sort_order, g.created_at), '[]')
      from public.gallery_items g where g.invitation_id = i.id
    ),
    'gifts', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id, 'type', a.type, 'holder', a.holder, 'provider', a.provider,
        'number', a.account_number, 'address', a.address
      ) order by a.sort_order, a.created_at), '[]')
      from public.gift_accounts a where a.invitation_id = i.id
    )
  )
  from public.invitations i
  where i.slug = target_slug and i.status = 'published' and i.expires_at > now();
$$;

-- Supabase memberi izin memanggil fungsi ke semua orang secara bawaan.
revoke all on function
  public.start_trial(uuid), public.get_invitation_route(text),
  public.get_public_invitation(text)
from public, anon, authenticated;
grant execute on function public.start_trial(uuid) to authenticated;
grant execute on function
  public.get_invitation_route(text), public.get_public_invitation(text)
to anon, authenticated;

commit;
