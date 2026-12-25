-- Link pribadi untuk setiap tamu dan pesan undangan WhatsApp.

begin;

-- Kode acak 8 huruf di link pribadi.
alter table public.guests
  add column code text not null
    default left(
      translate(encode(uuid_send(gen_random_uuid()), 'base64'), '+/', 'xy'), 8
    )
    check (code ~ '^[A-Za-z0-9]{8}$'),
  add constraint guests_code_unique unique (invitation_id, code);

-- Kosong berarti memakai pesan bawaan.
alter table public.invitations
  add column guest_message text check (char_length(guest_message) <= 1000);
grant insert (guest_message), update (guest_message) on public.invitations
  to authenticated;

-- ---------------------------------------------------------------------------
-- RSVP mengenali kode tamu. Isinya sama dengan versi sebelumnya, ditambah
-- guest_code: kiriman dengan kode yang sama selalu memperbarui satu jawaban,
-- dari HP mana pun. Kode yang tidak dikenal diabaikan.
-- ---------------------------------------------------------------------------

drop function public.submit_rsvp(text, text, text, text, integer, text);

create function public.submit_rsvp(
  target_slug text,
  sender_key text,
  guest_name text,
  attendance text,
  guest_count integer,
  message text,
  guest_code text default null
) returns uuid
language plpgsql volatile security definer set search_path = ''
as $$
declare
  target uuid;
  guest uuid;
  hash text := encode(sha256(convert_to(sender_key, 'UTF8')), 'hex');
  clean_name text :=
    btrim(regexp_replace(submit_rsvp.guest_name, '\s+', ' ', 'g'));
  clean_message text :=
    btrim(coalesce(submit_rsvp.message, ''), E' \t\r\n');
  people integer := case
    when submit_rsvp.attendance = 'tidak-hadir' then 0
    else submit_rsvp.guest_count
  end;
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

  select g.id into guest from public.guests g
    where g.invitation_id = target and g.code = submit_rsvp.guest_code;

  if (select count(*) from public.rsvps r where r.invitation_id = target) >= 2000
    and not exists (
      select 1 from public.rsvps r
      where r.invitation_id = target
        and case when guest is null then r.sender_hash = hash
          else r.guest_id = guest end
    )
  then
    raise exception 'Jawaban sudah penuh' using errcode = 'P0001', hint = 'full';
  end if;

  if guest is not null then
    insert into public.rsvps as r
      (invitation_id, guest_id, name, attendance, guest_count, message)
    values
      (target, guest, clean_name, submit_rsvp.attendance, people, clean_message)
    on conflict (guest_id) do update set
      name = excluded.name,
      attendance = excluded.attendance,
      guest_count = excluded.guest_count,
      message = excluded.message
    returning r.id into saved;
  else
    insert into public.rsvps as r
      (invitation_id, sender_hash, name, attendance, guest_count, message)
    values
      (target, hash, clean_name, submit_rsvp.attendance, people, clean_message)
    on conflict (invitation_id, sender_hash) do update set
      name = excluded.name,
      attendance = excluded.attendance,
      guest_count = excluded.guest_count,
      message = excluded.message
    returning r.id into saved;
  end if;
  return saved;
end;
$$;

revoke all on function
  public.submit_rsvp(text, text, text, text, integer, text, text)
from public, anon, authenticated;
grant execute on function
  public.submit_rsvp(text, text, text, text, integer, text, text)
to anon, authenticated;

commit;
