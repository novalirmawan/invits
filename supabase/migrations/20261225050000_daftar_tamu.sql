-- Daftar tamu: maksimal 1.000 tamu per undangan.

begin;

-- Dihitung sekali per perintah, karena ratusan tamu bisa ditambah sekaligus.
create function private.guard_guest_count() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Undangan dikunci dulu, supaya dua permintaan bersamaan tetap terhitung.
  perform 1 from public.invitations
    where id in (select invitation_id from new_guests)
    order by id for no key update;
  if exists (
    select 1 from public.guests
    where invitation_id in (select invitation_id from new_guests)
    group by invitation_id having count(*) > 1000
  ) then
    raise exception 'Daftar tamu sudah berisi 1.000 nama'
      using errcode = 'check_violation', constraint = 'guests_max_count';
  end if;
  return null;
end;
$$;
revoke all on function private.guard_guest_count() from public;

create trigger guard_guest_count
  after insert on public.guests
  referencing new table as new_guests
  for each statement execute function private.guard_guest_count();

-- Tamu tidak bisa dipindah ke undangan lain, supaya batasnya tidak terlewati.
revoke update on public.guests from authenticated;
grant update (name, group_name, whatsapp_sent_at) on public.guests
  to authenticated;

commit;
