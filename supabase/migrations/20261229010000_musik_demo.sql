-- Musik demo: satu musik bawaan yang diputar di semua demo tema.
--
-- Kalau belum dipilih atau sedang disembunyikan, demo memakai "Melodi contoh".

begin;

alter table public.music_tracks
  add column is_demo boolean not null default false;

-- Paling banyak satu musik demo.
create unique index music_tracks_one_demo on public.music_tracks (is_demo)
  where is_demo;

create function public.admin_set_demo_track(target uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  update public.music_tracks set is_demo = false where is_demo and id <> target;
  update public.music_tracks set is_demo = true where id = target and is_active;
  if not found then
    raise exception 'Musik tidak ditemukan atau disembunyikan'
      using errcode = 'P0001', hint = 'not_found';
  end if;
end;
$$;
revoke all on function public.admin_set_demo_track(uuid)
from public, anon, authenticated;
grant execute on function public.admin_set_demo_track(uuid) to authenticated;

-- Sama seperti sebelumnya, ditambah tanda musik demo.
create or replace function public.admin_list_catalog() returns jsonb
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
        'isDemo', m.is_demo,
        'usage', (select count(*) from public.invitations i where i.music_id = m.id)
      ) order by m.title, m.id), '[]')
      from public.music_tracks m
    )
  );
end;
$$;

commit;
