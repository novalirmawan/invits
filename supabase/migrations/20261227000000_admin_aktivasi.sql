-- Admin: daftar undangan, aktivasi, dan riwayat masa aktif.
--
-- Admin tetap tidak bisa membaca daftar tamu, RSVP, dan amplop pelanggan.
-- Email pemilik hanya bisa dibaca admin lewat fungsi di bawah.

begin;

-- ---------------------------------------------------------------------------
-- Riwayat: setiap perubahan status atau masa aktif tercatat sendiri, lewat
-- jalan apa pun. Tidak ada yang bisa menulis atau menghapusnya dari aplikasi.
-- ---------------------------------------------------------------------------

create table public.activation_log (
  id bigint generated always as identity primary key,
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  -- Kosong berarti diubah langsung di database
  actor_id uuid references public.profiles (id) on delete set null,
  is_trial boolean not null,
  old_status text not null,
  new_status text not null,
  old_expires_at timestamptz,
  new_expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index activation_log_invitation_idx
  on public.activation_log (invitation_id, id desc);
create index activation_log_actor_idx on public.activation_log (actor_id);

alter table public.activation_log enable row level security;
revoke all on public.activation_log from anon, authenticated;
grant select on public.activation_log to authenticated;
create policy "Admin melihat riwayat aktivasi" on public.activation_log
  for select to authenticated using ((select private.is_admin()));

create function private.log_activation() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.activation_log (
    invitation_id, actor_id, is_trial,
    old_status, new_status, old_expires_at, new_expires_at
  ) values (
    new.id, (select auth.uid()),
    new.trial_started_at is distinct from old.trial_started_at,
    old.status, new.status, old.expires_at, new.expires_at
  );
  return null;
end;
$$;
revoke all on function private.log_activation() from public;

create trigger log_activation after update on public.invitations
  for each row
  when ((old.status, old.expires_at) is distinct from (new.status, new.expires_at))
  execute function private.log_activation();

-- ---------------------------------------------------------------------------
-- Fungsi admin. Semuanya memeriksa peran lebih dulu.
-- ---------------------------------------------------------------------------

create function private.require_admin() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Khusus admin' using errcode = 'insufficient_privilege';
  end if;
end;
$$;
revoke all on function private.require_admin() from public;

-- Syarat yang sama dengan tombol "Terbitkan" milik pelanggan.
create function private.is_publishable(target uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.invitations i
    where i.id = target
      and trim(coalesce(i.content #>> '{bride,fullName}', '')) <> ''
      and trim(coalesce(i.content #>> '{bride,nickname}', '')) <> ''
      and trim(coalesce(i.content #>> '{groom,fullName}', '')) <> ''
      and trim(coalesce(i.content #>> '{groom,nickname}', '')) <> ''
      and exists (select 1 from public.events e where e.invitation_id = i.id)
  );
$$;
revoke all on function private.is_publishable(uuid) from public;

-- 20 undangan per halaman, terbaru dulu. Isi "target" untuk satu undangan.
create function public.admin_list_invitations(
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
    where target is null or i.id = target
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

-- "previous" adalah masa aktif yang dilihat admin di layar. Kalau sudah berubah,
-- misalnya tombol tertekan dua kali, permintaannya ditolak.
create function public.admin_activate_invitation(
  target uuid, previous timestamptz, new_expiry timestamptz
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  current_expiry timestamptz;
begin
  perform private.require_admin();
  if new_expiry is null or new_expiry <= now()
    or new_expiry > now() + interval '10 years' then
    raise exception 'Masa aktif tidak masuk akal'
      using errcode = 'P0001', hint = 'bad_expiry';
  end if;

  select i.expires_at into current_expiry
    from public.invitations i where i.id = target for update;
  if not found then
    raise exception 'Undangan tidak ditemukan'
      using errcode = 'P0001', hint = 'not_found';
  end if;
  if current_expiry is distinct from previous then
    raise exception 'Masa aktif sudah berubah'
      using errcode = 'P0001', hint = 'changed';
  end if;
  if not private.is_publishable(target) then
    raise exception 'Nama mempelai atau acara belum diisi'
      using errcode = 'P0001', hint = 'incomplete';
  end if;

  update public.invitations
    set status = 'published', expires_at = new_expiry where id = target;
end;
$$;

-- Masa aktifnya tidak diubah, supaya bisa dilanjutkan nanti.
create function public.admin_suspend_invitation(target uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  update public.invitations set status = 'suspended'
    where id = target and status = 'published';
  if not found then
    raise exception 'Undangan tidak ditemukan atau tidak sedang terbit'
      using errcode = 'P0001', hint = 'not_published';
  end if;
end;
$$;

revoke all on function
  public.admin_list_invitations(text, text, int, uuid),
  public.admin_activate_invitation(uuid, timestamptz, timestamptz),
  public.admin_suspend_invitation(uuid)
from public, anon, authenticated;
grant execute on function
  public.admin_list_invitations(text, text, int, uuid),
  public.admin_activate_invitation(uuid, timestamptz, timestamptz),
  public.admin_suspend_invitation(uuid)
to authenticated;

commit;
