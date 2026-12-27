-- Admin: daftar pengguna, tema, dan musik bawaan.
--
-- Tema dan musik yang disembunyikan tidak bisa dipilih lagi, tetapi undangan
-- yang sudah memakainya tidak berubah.

begin;

create policy "Tema yang sedang dipakai sendiri" on public.themes
  for select to authenticated using (
    exists (
      select 1 from public.invitations i
      where i.theme_id = themes.id and i.user_id = (select auth.uid())
    )
  );
create policy "Musik yang sedang dipakai sendiri" on public.music_tracks
  for select to authenticated using (
    exists (
      select 1 from public.invitations i
      where i.music_id = music_tracks.id and i.user_id = (select auth.uid())
    )
  );

-- Sama seperti sebelumnya, tetapi musik yang disembunyikan tetap berbunyi.
create or replace function public.get_public_invitation(target_slug text) returns jsonb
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
      from public.music_tracks m where m.id = i.music_id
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

-- ---------------------------------------------------------------------------
-- File musik bawaan: "bawaan/<uuid>.mp3" di penyimpanan "music".
-- ---------------------------------------------------------------------------

create function private.can_manage_track_file(path text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.is_admin() and path ~
    '^bawaan/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|m4a)$';
$$;
revoke all on function private.can_manage_track_file(text) from public;
grant execute on function private.can_manage_track_file(text) to authenticated;

create policy "Admin melihat file musik bawaan" on storage.objects
  for select to authenticated
  using (bucket_id = 'music' and private.can_manage_track_file(name));
create policy "Admin mengunggah musik bawaan" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'music' and private.can_manage_track_file(name));
create policy "Admin menghapus musik bawaan" on storage.objects
  for delete to authenticated
  using (bucket_id = 'music' and private.can_manage_track_file(name));

-- ---------------------------------------------------------------------------
-- Daftar untuk halaman admin
-- ---------------------------------------------------------------------------

-- 20 pengguna per halaman, terbaru dulu.
create function public.admin_list_users(
  search text default '', page_number int default 1
)
returns table (
  id uuid, full_name text, email text, is_admin boolean,
  is_confirmed boolean, has_used_trial boolean, created_at timestamptz,
  invitation_count bigint, active_count bigint, total bigint
)
language plpgsql stable security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  keyword text := lower(trim(coalesce(search, '')));
begin
  perform private.require_admin();
  return query
  with halaman as (
    select p.id, p.full_name, u.email::text as email, p.role,
      u.email_confirmed_at, p.trial_used_at, p.created_at,
      count(*) over () as total
    from public.profiles p
    join auth.users u on u.id = p.id
    where keyword = ''
      or strpos(lower(p.full_name), keyword) > 0
      or strpos(lower(coalesce(u.email, '')), keyword) > 0
    order by p.created_at desc, p.id
    limit 20 offset (greatest(1, least(page_number, 10000)) - 1) * 20
  )
  select h.id, h.full_name, h.email, h.role = 'admin',
    h.email_confirmed_at is not null, h.trial_used_at is not null,
    h.created_at, n.semua, n.aktif, h.total
  from halaman h
  cross join lateral (
    select count(*) as semua,
      count(*) filter (
        where i.status = 'published' and i.expires_at > now()
      ) as aktif
    from public.invitations i where i.user_id = h.id
  ) n
  order by h.created_at desc, h.id;
end;
$$;

-- Tema dan musik beserta jumlah undangan yang memakainya.
create function public.admin_list_catalog() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return jsonb_build_object(
    'themes', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', t.id, 'name', t.name, 'isActive', t.is_active,
        'usage', (select count(*) from public.invitations i where i.theme_id = t.id)
      ) order by t.name), '[]')
      from public.themes t
    ),
    'music', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.id, 'title', m.title, 'url', m.url, 'isActive', m.is_active,
        'usage', (select count(*) from public.invitations i where i.music_id = m.id)
      ) order by m.title, m.id), '[]')
      from public.music_tracks m
    )
  );
end;
$$;

revoke all on function
  public.admin_list_users(text, int), public.admin_list_catalog()
from public, anon, authenticated;
grant execute on function
  public.admin_list_users(text, int), public.admin_list_catalog()
to authenticated;

commit;
