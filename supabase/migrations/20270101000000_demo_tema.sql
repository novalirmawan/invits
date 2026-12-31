-- Demo tema: setiap tema punya isi demo sendiri, diubah lewat halaman admin.
--
-- Isinya disimpan seperti undangan biasa, supaya memakai editor yang sama.
-- Statusnya selalu draf, jadi tidak punya tamu dan tidak bisa dibuka lewat
-- alamat undangan. Tema tanpa isi sendiri memakai contoh bawaan.

begin;

create table public.theme_demos (
  theme_id text primary key references public.themes (id) on delete cascade,
  invitation_id uuid not null unique
    references public.invitations (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Hanya dibaca admin. Yang menulis hanya fungsi admin_open_demo di bawah.
alter table public.theme_demos enable row level security;
revoke all on public.theme_demos from anon, authenticated;
grant select on public.theme_demos to authenticated;
create policy "Admin melihat demo tema" on public.theme_demos
  for select to authenticated using ((select private.is_admin()));

create function private.is_theme_demo(target uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.theme_demos where invitation_id = target
  );
$$;

-- Buka demo sebuah tema untuk diedit. Dibuat dulu kalau belum ada, dengan isi
-- awal dari aplikasi. Pemiliknya berpindah ke admin yang membukanya.
create function public.admin_open_demo(target_theme text, initial jsonb)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  demo_id uuid;
begin
  perform private.require_admin();
  -- Tema dikunci, supaya tombol yang tertekan dua kali tidak membuat dua demo.
  perform 1 from public.themes where id = target_theme for update;
  if not found then
    raise exception 'Tema tidak ditemukan'
      using errcode = 'P0001', hint = 'not_found';
  end if;

  select invitation_id into demo_id
    from public.theme_demos where theme_id = target_theme;
  if found then
    update public.invitations set user_id = caller
      where id = demo_id and user_id <> caller;
    return demo_id;
  end if;

  demo_id := gen_random_uuid();
  insert into public.invitations (id, user_id, slug, theme_id, title, content)
    values (
      demo_id, caller, 'contoh-' || replace(demo_id::text, '-', ''),
      target_theme, initial ->> 'title', initial -> 'content'
    );
  insert into public.theme_demos (theme_id, invitation_id)
    values (target_theme, demo_id);
  insert into public.events (
    invitation_id, name, starts_at, ends_at, time_zone, venue, address,
    maps_url, is_main, sort_order
  )
  select demo_id, e.name, e.starts_at, e.ends_at, e.time_zone, e.venue,
    e.address, e.maps_url, e.is_main, e.sort_order
  from jsonb_to_recordset(initial -> 'events') as e (
    name text, starts_at timestamptz, ends_at timestamptz, time_zone text,
    venue text, address text, maps_url text, is_main boolean, sort_order int
  );
  insert into public.gift_accounts (
    invitation_id, type, holder, provider, account_number, address, sort_order
  )
  select demo_id, g.type, g.holder, g.provider, g.account_number, g.address,
    g.sort_order
  from jsonb_to_recordset(initial -> 'gifts') as g (
    type text, holder text, provider text, account_number text, address text,
    sort_order int
  );
  return demo_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Pembacaan untuk pengunjung
-- ---------------------------------------------------------------------------

-- Isi satu undangan, dipakai halaman tamu dan halaman demo. Tidak bisa
-- dipanggil dari internet. Setiap kolom ditulis satu per satu supaya pemilik,
-- daftar tamu, dan masa aktif tidak ikut bocor.
create function private.invitation_data(target uuid) returns jsonb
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
  where i.id = target;
$$;

create or replace function public.get_public_invitation(target_slug text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select private.invitation_data(i.id)
  from public.invitations i
  where i.slug = target_slug and i.status = 'published' and i.expires_at > now();
$$;

-- Kosong berarti tema ini memakai contoh bawaan. Kalau pemiliknya bukan admin
-- lagi, isinya tidak ditampilkan sampai admin lain membuka editornya.
create function public.get_theme_demo(target_theme text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select private.invitation_data(d.invitation_id)
    || jsonb_build_object('id', d.invitation_id)
  from public.theme_demos d
  join public.invitations i on i.id = d.invitation_id
  join public.profiles p on p.id = i.user_id and p.role = 'admin'
  where d.theme_id = target_theme;
$$;

-- ---------------------------------------------------------------------------
-- Daftar admin: sama seperti sebelumnya, tetapi demo tidak ikut dihitung.
-- ---------------------------------------------------------------------------

create or replace function public.admin_list_invitations(
  search text default '',
  live_status text default null,
  page_number int default 1,
  target uuid default null
)
returns table (
  id uuid, title text, slug text, status text, theme_id text,
  trial_started_at timestamptz, expires_at timestamptz, created_at timestamptz,
  owner_name text, owner_email text, is_publishable boolean, total bigint
)
language plpgsql stable security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  keyword text := lower(trim(coalesce(search, '')));
begin
  perform private.require_admin();
  return query
  with semua as (
    select i.id, i.title, i.slug, i.status, i.theme_id, i.trial_started_at,
      i.expires_at, i.created_at, p.full_name, u.email::text as email,
      -- Sama dengan getLiveStatus() di src/lib/invitation-status.ts
      case
        when i.status <> 'published' then i.status
        when i.expires_at is null or i.expires_at <= now() then 'expired'
        when i.expires_at <= i.trial_started_at + interval '72 hours' then 'trial'
        else 'active'
      end as live
    from public.invitations i
    join public.profiles p on p.id = i.user_id
    join auth.users u on u.id = i.user_id
    where (target is null or i.id = target)
      and not private.is_theme_demo(i.id)
  )
  select s.id, s.title, s.slug, s.status, s.theme_id, s.trial_started_at,
    s.expires_at, s.created_at, s.full_name, s.email,
    private.is_publishable(s.id), count(*) over ()
  from semua s
  where (live_status is null or s.live = live_status)
    and (
      keyword = ''
      or strpos(lower(coalesce(s.title, '')), keyword) > 0
      or strpos(s.slug, keyword) > 0
      or strpos(lower(s.full_name), keyword) > 0
      or strpos(lower(coalesce(s.email, '')), keyword) > 0
    )
  order by s.created_at desc, s.id
  limit 20 offset (greatest(1, least(page_number, 10000)) - 1) * 20;
end;
$$;

create or replace function public.admin_list_users(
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
    from public.invitations i
    where i.user_id = h.id and not private.is_theme_demo(i.id)
  ) n
  order by h.created_at desc, h.id;
end;
$$;

create or replace function public.admin_list_catalog() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return jsonb_build_object(
    'themes', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', t.id, 'name', t.name, 'isActive', t.is_active,
        'hasDemo', exists (select 1 from public.theme_demos d where d.theme_id = t.id),
        'usage', (
          select count(*) from public.invitations i
          where i.theme_id = t.id and not private.is_theme_demo(i.id)
        )
      ) order by t.name), '[]')
      from public.themes t
    ),
    'music', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.id, 'title', m.title, 'url', m.url, 'isActive', m.is_active,
        'isDemo', m.is_demo,
        'usage', (
          select count(*) from public.invitations i
          where i.music_id = m.id and not private.is_theme_demo(i.id)
        )
      ) order by m.title, m.id), '[]')
      from public.music_tracks m
    )
  );
end;
$$;

revoke all on function
  private.is_theme_demo(uuid), private.invitation_data(uuid)
from public;
revoke all on function
  public.admin_open_demo(text, jsonb), public.get_theme_demo(text)
from public, anon, authenticated;
grant execute on function public.admin_open_demo(text, jsonb) to authenticated;
grant execute on function public.get_theme_demo(text) to anon, authenticated;

commit;
