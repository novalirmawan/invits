-- Skema awal Invits: 9 tabel, Row Level Security, dan kolom yang dikunci.
--
-- Prinsip akses:
--   * Pengunjung (anon) hanya bisa membaca tema dan musik yang aktif.
--     Undangan publik dan RSVP dibuka lewat fungsi khusus di Milestone 3 dan 4,
--     supaya daftar undangan dan data pemiliknya tidak bisa ditelusuri.
--   * Pelanggan (authenticated) hanya mengakses datanya sendiri.
--   * Admin melihat pengguna dan undangan, tetapi tidak membaca tamu,
--     ucapan, atau rekening pelanggan.

begin;

-- ---------------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  role text not null default 'user' check (role in ('user', 'admin')),
  trial_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.themes (
  -- Kode tema, sama dengan slug di src/themes/index.ts
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 60),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  url text not null unique check (url ~ '^(https://|/)' and char_length(url) <= 500),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null unique
    constraint invitations_slug_format check (
      slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 60
    )
    constraint invitations_slug_reserved check (
      slug not in (
        'admin', 'login', 'register', 'dashboard', 'demo', 'api', 'pricing',
        'faq', 'terms', 'privacy', 'forgot-password', 'reset-password',
        -- Tambahan: alamat yang dipakai atau mungkin dipakai sistem
        'auth', 'logout', 'musik', 'www', 'help', 'support', 'invits'
      )
    ),
  event_type text not null default 'wedding' check (event_type in ('wedding')),
  theme_id text not null references public.themes (id),
  music_id uuid references public.music_tracks (id) on delete set null,
  title text check (char_length(title) <= 150),
  cover_path text check (char_length(cover_path) <= 500),
  -- Data mempelai, teks pembuka dan penutup, dan kisah cinta. Disimpan sebagai
  -- JSON supaya jenis acara lain nanti bisa punya isi yang berbeda.
  content jsonb not null default '{}' check (
    jsonb_typeof(content) = 'object' and octet_length(content::text) <= 20000
  ),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'suspended', 'expired')),
  trial_started_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.invitations (user_id);
create index on public.invitations (theme_id);
create index on public.invitations (music_id);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  starts_at timestamptz not null,
  -- Kosong berarti "sampai selesai"
  ends_at timestamptz check (ends_at > starts_at),
  time_zone text not null default 'Asia/Jakarta'
    check (time_zone in ('Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura')),
  venue text not null default '' check (char_length(venue) <= 150),
  address text not null default '' check (char_length(address) <= 500),
  maps_url text check (maps_url ~ '^https://' and char_length(maps_url) <= 1000),
  -- Acara untuk hitung mundur dan tanggal di sampul
  is_main boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.events (invitation_id);
create unique index events_one_main on public.events (invitation_id) where is_main;

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  image_path text not null check (char_length(image_path) between 1 and 500),
  caption text not null default '' check (char_length(caption) <= 150),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.gallery_items (invitation_id);

create table public.gift_accounts (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  type text not null check (type in ('bank', 'ewallet', 'address')),
  holder text not null check (char_length(holder) between 1 and 100),
  provider text check (char_length(provider) between 1 and 100),
  account_number text check (char_length(account_number) between 1 and 50),
  address text check (char_length(address) between 1 and 500),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint gift_accounts_complete check (
    case
      when type = 'address' then
        address is not null and provider is null and account_number is null
      else
        provider is not null and account_number is not null and address is null
    end
  )
);
create index on public.gift_accounts (invitation_id);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  group_name text check (char_length(group_name) <= 50),
  -- Kosong berarti pesan WhatsApp belum dikirim
  whatsapp_sent_at timestamptz,
  created_at timestamptz not null default now(),
  -- Dipakai rsvps untuk memastikan tamu berasal dari undangan yang sama
  unique (id, invitation_id)
);
create index on public.guests (invitation_id);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  -- Unik: kiriman ulang dari tamu yang sama memperbarui jawaban lama
  guest_id uuid unique,
  name text not null check (char_length(name) between 1 and 80),
  attendance text not null check (attendance in ('hadir', 'tidak-hadir', 'ragu')),
  guest_count smallint not null default 1 check (guest_count between 0 and 5),
  message text not null default '' check (char_length(message) <= 500),
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (guest_id, invitation_id)
    references public.guests (id, invitation_id) on delete set null (guest_id)
);
create index on public.rsvps (invitation_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Fungsi bantu. Skema "private" tidak bisa dipanggil dari internet.
-- ---------------------------------------------------------------------------

create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create function private.owns_invitation(target uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.invitations
    where id = target and user_id = (select auth.uid())
  );
$$;

create function private.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Setiap akun baru otomatis punya profil dengan peran 'user'.
create function private.create_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100)
  );
  return new;
end;
$$;

-- Dua penjaga di bawah ini sengaja BUKAN "security definer", supaya
-- current_user menunjukkan pemanggil sebenarnya. Permintaan dari aplikasi
-- selalu memakai peran anon atau authenticated. Fungsi server seperti
-- "mulai uji coba" berjalan sebagai pemilik database, jadi boleh lewat.

create function private.guard_profile() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated')
    and (new.role, new.trial_used_at)
      is distinct from (old.role, old.trial_used_at)
    and not private.is_admin()
  then
    raise exception 'Kolom ini hanya boleh diubah admin'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

create function private.guard_invitation() returns trigger
language plpgsql set search_path = ''
as $$
declare
  is_locked_change boolean;
begin
  if tg_op = 'INSERT' then
    is_locked_change :=
      (new.status, new.trial_started_at, new.expires_at)
        is distinct from ('draft'::text, null::timestamptz, null::timestamptz);
  else
    is_locked_change :=
      (new.status, new.trial_started_at, new.expires_at)
        is distinct from (old.status, old.trial_started_at, old.expires_at);
  end if;

  if is_locked_change
    and current_user in ('anon', 'authenticated')
    and not private.is_admin()
  then
    raise exception 'Kolom ini hanya boleh diubah admin'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

revoke all on all functions in schema private from public;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.owns_invitation(uuid) to authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.create_profile();

create trigger guard_profile before update on public.profiles
  for each row execute function private.guard_profile();
create trigger guard_invitation before insert or update on public.invitations
  for each row execute function private.guard_invitation();

create trigger set_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.invitations
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.rsvps
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Hak dasar: cabut semuanya, lalu beri seperlunya.
-- ---------------------------------------------------------------------------

revoke all on
  public.profiles, public.themes, public.music_tracks, public.invitations,
  public.events, public.gallery_items, public.gift_accounts, public.guests,
  public.rsvps
from anon, authenticated;

grant select on public.themes, public.music_tracks to anon, authenticated;
grant insert, update, delete on public.themes, public.music_tracks to authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, role, trial_used_at) on public.profiles to authenticated;

grant select, delete on public.invitations to authenticated;
grant insert (
  user_id, slug, event_type, theme_id, music_id, title, cover_path, content,
  status, trial_started_at, expires_at
) on public.invitations to authenticated;
grant update (
  slug, event_type, theme_id, music_id, title, cover_path, content,
  status, trial_started_at, expires_at
) on public.invitations to authenticated;

grant select, insert, update, delete on
  public.events, public.gallery_items, public.gift_accounts, public.guests
to authenticated;

-- Pelanggan memoderasi ucapan, tetapi tidak bisa mengubah isinya.
grant select, delete on public.rsvps to authenticated;
grant update (is_visible) on public.rsvps to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.themes enable row level security;
alter table public.music_tracks enable row level security;
alter table public.invitations enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.gift_accounts enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;

create policy "Lihat profil sendiri atau admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "Ubah profil sendiri atau admin" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()))
  with check (id = (select auth.uid()) or (select private.is_admin()));

create policy "Tema aktif bisa dilihat umum" on public.themes
  for select to anon, authenticated using (is_active);
create policy "Admin mengelola tema" on public.themes
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Musik aktif bisa dilihat umum" on public.music_tracks
  for select to anon, authenticated using (is_active);
create policy "Admin mengelola musik" on public.music_tracks
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Lihat undangan sendiri atau admin" on public.invitations
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "Buat undangan sendiri" on public.invitations
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Ubah undangan sendiri atau admin" on public.invitations
  for update to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "Hapus undangan sendiri" on public.invitations
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Kelola acara undangan sendiri" on public.events
  for all to authenticated
  using (private.owns_invitation(invitation_id))
  with check (private.owns_invitation(invitation_id));
create policy "Kelola galeri undangan sendiri" on public.gallery_items
  for all to authenticated
  using (private.owns_invitation(invitation_id))
  with check (private.owns_invitation(invitation_id));
create policy "Kelola amplop undangan sendiri" on public.gift_accounts
  for all to authenticated
  using (private.owns_invitation(invitation_id))
  with check (private.owns_invitation(invitation_id));
create policy "Kelola tamu undangan sendiri" on public.guests
  for all to authenticated
  using (private.owns_invitation(invitation_id))
  with check (private.owns_invitation(invitation_id));

create policy "Lihat RSVP undangan sendiri" on public.rsvps
  for select to authenticated
  using (private.owns_invitation(invitation_id));
create policy "Moderasi RSVP undangan sendiri" on public.rsvps
  for update to authenticated
  using (private.owns_invitation(invitation_id))
  with check (private.owns_invitation(invitation_id));
create policy "Hapus RSVP undangan sendiri" on public.rsvps
  for delete to authenticated
  using (private.owns_invitation(invitation_id));

-- ---------------------------------------------------------------------------
-- Katalog awal
-- ---------------------------------------------------------------------------

insert into public.themes (id, name) values
  ('minimalis-elegan', 'Minimalis Elegan'),
  ('modern-mewah', 'Modern Mewah');

insert into public.music_tracks (title, url) values
  ('Melodi contoh', '/musik/melodi-contoh.mp3');

commit;
