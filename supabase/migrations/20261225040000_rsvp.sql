-- RSVP dan ucapan dari tamu.
--
-- Tamu tidak bisa menyentuh tabel rsvps. Mereka hanya bisa mengirim lewat
-- submit_rsvp() dan membaca ucapan yang tampil lewat get_public_wishes().

begin;

-- Setiap perangkat memegang kunci acak untuk mengubah jawabannya sendiri. Yang
-- disimpan hanya sidiknya, supaya kunci itu tidak bisa dipakai orang lain.
alter table public.rsvps
  add column sender_hash text,
  add constraint rsvps_one_per_sender unique (invitation_id, sender_hash);

-- Catatan kiriman 10 menit terakhir untuk membatasi spam. Alamat internet
-- pengirim disamarkan, dan catatannya dihapus otomatis.
create table private.rsvp_attempts (
  sender_ip text not null,
  created_at timestamptz not null default now()
);
create index on private.rsvp_attempts (sender_ip);
create index on private.rsvp_attempts (created_at);
alter table private.rsvp_attempts enable row level security;

create function private.limit_rsvp(invitation_id uuid) returns void
language plpgsql volatile security definer set search_path = ''
as $$
declare
  headers json := nullif(current_setting('request.headers', true), '')::json;
  ip text := coalesce(
    headers ->> 'cf-connecting-ip',
    split_part(headers ->> 'x-forwarded-for', ',', 1)
  );
  sender text;
begin
  if coalesce(ip, '') = '' then return; end if;
  -- Satu pelanggan IPv6 memegang banyak alamat, jadi yang dilihat awalannya.
  if ip like '%:%' then
    ip := array_to_string((string_to_array(ip, ':'))[1:4], ':');
  end if;
  sender := md5(invitation_id::text || ip);

  -- Kiriman dari alamat yang sama diantrekan, supaya semuanya terhitung.
  perform pg_advisory_xact_lock(hashtextextended(sender, 0));
  delete from private.rsvp_attempts
    where created_at < now() - interval '10 minutes';
  if (
    select count(*) from private.rsvp_attempts where sender_ip = sender
  ) >= 20 then
    raise exception 'Terlalu banyak kiriman'
      using errcode = 'P0001', hint = 'rate_limited';
  end if;
  insert into private.rsvp_attempts (sender_ip) values (sender);
end;
$$;

-- Simpan jawaban tamu. Kiriman ulang dari perangkat yang sama memperbarui
-- jawaban lama, dan ucapan yang sudah disembunyikan tetap tersembunyi.
create function public.submit_rsvp(
  target_slug text,
  sender_key text,
  guest_name text,
  attendance text,
  guest_count integer,
  message text
) returns uuid
language plpgsql volatile security definer set search_path = ''
as $$
declare
  target uuid;
  hash text := encode(sha256(convert_to(sender_key, 'UTF8')), 'hex');
  saved uuid;
begin
  select id into target from public.invitations
    where slug = target_slug and status = 'published' and expires_at > now();
  if target is null then
    raise exception 'Undangan tidak aktif'
      using errcode = 'P0001', hint = 'not_active';
  end if;
  if sender_key is null or char_length(sender_key) not between 20 and 100 then
    raise exception 'Kunci pengirim tidak sah' using errcode = 'check_violation';
  end if;
  if submit_rsvp.attendance <> 'tidak-hadir'
    and coalesce(submit_rsvp.guest_count, 0) not between 1 and 5
  then
    raise exception 'Jumlah tamu harus 1 sampai 5'
      using errcode = 'check_violation';
  end if;

  perform private.limit_rsvp(target);

  if (select count(*) from public.rsvps r where r.invitation_id = target) >= 2000
    and not exists (
      select 1 from public.rsvps r
      where r.invitation_id = target and r.sender_hash = hash
    )
  then
    raise exception 'Jawaban sudah penuh' using errcode = 'P0001', hint = 'full';
  end if;

  insert into public.rsvps as r
    (invitation_id, sender_hash, name, attendance, guest_count, message)
  values (
    target,
    hash,
    btrim(regexp_replace(submit_rsvp.guest_name, '\s+', ' ', 'g')),
    submit_rsvp.attendance,
    case when submit_rsvp.attendance = 'tidak-hadir' then 0
      else submit_rsvp.guest_count end,
    btrim(coalesce(submit_rsvp.message, ''), E' \t\r\n')
  )
  on conflict (invitation_id, sender_hash) do update set
    name = excluded.name,
    attendance = excluded.attendance,
    guest_count = excluded.guest_count,
    message = excluded.message
  returning r.id into saved;
  return saved;
end;
$$;

-- Ucapan yang tampil, terbaru dulu, 20 sekaligus. Baris ke-21 hanya tanda
-- bahwa masih ada ucapan lain. Jumlah tamu sengaja tidak ikut.
create function public.get_public_wishes(
  target_slug text,
  before_at timestamptz default null,
  before_id uuid default null
) returns table (
  id uuid, name text, attendance text, message text, created_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select r.id, r.name, r.attendance, r.message, r.created_at
  from public.rsvps r
  join public.invitations i on i.id = r.invitation_id
  where i.slug = target_slug and i.status = 'published' and i.expires_at > now()
    and r.is_visible and r.message <> ''
    and (before_at is null or (r.created_at, r.id) < (before_at, before_id))
  order by r.created_at desc, r.id desc
  limit 21;
$$;

revoke all on function
  private.limit_rsvp(uuid),
  public.submit_rsvp(text, text, text, text, integer, text),
  public.get_public_wishes(text, timestamptz, uuid)
from public, anon, authenticated;
grant execute on function
  public.submit_rsvp(text, text, text, text, integer, text),
  public.get_public_wishes(text, timestamptz, uuid)
to anon, authenticated;

commit;
