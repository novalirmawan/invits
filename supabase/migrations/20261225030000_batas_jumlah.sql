-- Batas jumlah: 10 undangan per akun, 10 acara dan 10 amplop per undangan.
--
-- Mencegah satu akun memenuhi database dan penyimpanan. Data yang sudah ada
-- tidak dihapus. Admin boleh membuat undangan lebih dari 10.

begin;

create function private.guard_invitation_count() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Profil dikunci dulu, supaya dua permintaan bersamaan tetap terhitung.
  perform 1 from public.profiles where id = new.user_id for no key update;
  if (
    select count(*) from public.invitations where user_id = new.user_id
  ) > 10 and not exists (
    select 1 from public.profiles where id = new.user_id and role = 'admin'
  ) then
    raise exception 'Akun sudah punya 10 undangan'
      using errcode = 'check_violation', constraint = 'invitations_max_count';
  end if;
  return null;
end;
$$;

-- Dipakai untuk tabel acara dan amplop.
create function private.guard_item_count() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  total bigint;
begin
  perform 1 from public.invitations where id = new.invitation_id
    for no key update;
  execute format(
    'select count(*) from public.%I where invitation_id = $1', tg_table_name
  ) into total using new.invitation_id;
  if total > 10 then
    raise exception 'Undangan sudah berisi 10 data'
      using errcode = 'check_violation',
        constraint = tg_table_name || '_max_count';
  end if;
  return null;
end;
$$;

revoke all on function
  private.guard_invitation_count(), private.guard_item_count()
from public;

-- Sesudah (after), supaya hak akses diperiksa lebih dulu.
create trigger guard_invitation_count after insert on public.invitations
  for each row execute function private.guard_invitation_count();
create trigger guard_event_count
  after insert or update of invitation_id on public.events
  for each row execute function private.guard_item_count();
create trigger guard_gift_count
  after insert or update of invitation_id on public.gift_accounts
  for each row execute function private.guard_item_count();

commit;
