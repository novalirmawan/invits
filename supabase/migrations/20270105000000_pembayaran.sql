-- Pembayaran: catatan pembayaran dan aktivasi otomatis setelah lunas.
--
-- Pelanggan hanya bisa membaca pembayarannya sendiri. Semua perubahan lewat
-- tiga fungsi di bawah, yang hanya bisa dipanggil server Invits dengan kunci
-- rahasia Supabase. Server memanggilnya setelah memeriksa status pembayaran
-- langsung ke Midtrans, bukan dari pengakuan browser.

begin;

create table public.payments (
  -- Juga menjadi nomor pesanan di Midtrans
  id uuid primary key default gen_random_uuid(),
  -- Catatan uang tetap ada walau undangan atau akunnya dihapus
  invitation_id uuid references public.invitations (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  invitation_title text not null,
  amount int not null check (amount > 0),
  -- Lama masa aktif yang dibeli, dalam bulan
  months int not null check (months between 1 and 24),
  -- Mode uji, tanpa uang asli
  is_sandbox boolean not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'expired', 'failed', 'refunded')),
  -- Alamat halaman bayar dan batas waktunya
  checkout_url text check (checkout_url ~ '^https://'),
  valid_until timestamptz not null,
  method text,
  provider_id text,
  paid_at timestamptz,
  -- Kosong berarti sudah lunas tetapi belum mengaktifkan undangan, misalnya
  -- karena dinonaktifkan atau dihapus. Admin yang menyelesaikannya.
  applied_at timestamptz,
  active_until timestamptz,
  created_at timestamptz not null default now(),
  check ((status in ('paid', 'refunded')) = (paid_at is not null))
);
create index payments_invitation_idx
  on public.payments (invitation_id, created_at desc);
create index payments_user_idx on public.payments (user_id, created_at desc);
create index payments_created_idx on public.payments (created_at desc);
-- Satu undangan hanya punya satu tagihan yang menunggu.
create unique index payments_one_pending
  on public.payments (invitation_id) where status = 'pending';

alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated, service_role;
grant select on public.payments to authenticated, service_role;
create policy "Pemilik dan admin melihat pembayaran" on public.payments
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Riwayat masa aktif mencatat pembayaran yang menyebabkannya.
alter table public.activation_log
  add column payment_id uuid references public.payments (id) on delete set null;
create index activation_log_payment_idx on public.activation_log (payment_id);

create or replace function private.log_activation() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.activation_log (
    invitation_id, actor_id, is_trial, payment_id,
    old_status, new_status, old_expires_at, new_expires_at
  ) values (
    new.id, (select auth.uid()),
    new.trial_started_at is distinct from old.trial_started_at,
    nullif(current_setting('invits.payment_id', true), '')::uuid,
    old.status, new.status, old.expires_at, new.expires_at
  );
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Membuat tagihan. Tagihan yang masih berlaku dipakai lagi, supaya tombol
--    yang ditekan dua kali tidak membuat dua tagihan.
-- ---------------------------------------------------------------------------

create function public.payment_start(
  target uuid, buyer uuid, price int, active_months int,
  sandbox boolean, valid_minutes int
) returns public.payments
language plpgsql security definer set search_path = ''
as $$
declare
  invitation public.invitations;
  payment public.payments;
begin
  -- Undangan dikunci, supaya dua permintaan bersamaan antre.
  select * into invitation from public.invitations i
    where i.id = target and i.user_id = buyer for update;
  if not found or private.is_theme_demo(target) then
    raise exception 'Undangan tidak ditemukan'
      using errcode = 'P0001', hint = 'not_found';
  end if;
  if invitation.status = 'suspended' then
    raise exception 'Undangan dinonaktifkan admin'
      using errcode = 'P0001', hint = 'suspended';
  end if;
  if not private.is_publishable(target) then
    raise exception 'Nama mempelai atau acara belum diisi'
      using errcode = 'P0001', hint = 'incomplete';
  end if;
  -- Uang uji tidak boleh menjadi jalan gratis bagi pelanggan.
  if sandbox and not exists (
    select 1 from public.profiles p where p.id = buyer and p.role = 'admin'
  ) then
    raise exception 'Mode uji hanya untuk admin'
      using errcode = 'P0001', hint = 'sandbox';
  end if;

  select * into payment from public.payments p
    where p.invitation_id = target and p.status = 'pending';
  if found then
    if payment.valid_until > now() + interval '2 minutes'
      and (payment.user_id, payment.amount, payment.months, payment.is_sandbox)
        = (buyer, price, active_months, sandbox) then
      return payment;
    end if;
    -- Kalau ternyata tetap dibayar, payment_settle() masih menerimanya.
    update public.payments set status = 'expired' where id = payment.id;
  end if;

  insert into public.payments (
    invitation_id, user_id, invitation_title, amount, months, is_sandbox,
    valid_until
  ) values (
    target, buyer, coalesce(nullif(trim(invitation.title), ''), invitation.slug),
    price, active_months, sandbox, now() + make_interval(mins => valid_minutes)
  ) returning * into payment;
  return payment;
end;
$$;

-- 2. Menyimpan alamat halaman bayar dari Midtrans.
create function public.payment_attach(payment uuid, url text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.payments set checkout_url = url
    where id = payment and status = 'pending' and checkout_url is null;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Mencatat status dari Midtrans. Aman dipanggil berkali-kali: satu
--    pembayaran hanya menambah masa aktif satu kali.
--    Mengembalikan keadaan terakhir pembayaran itu.
-- ---------------------------------------------------------------------------

create function public.payment_settle(
  payment uuid, new_status text, paid_amount int, sandbox boolean,
  payment_method text default null, transaction_id text default null
) returns public.payments
language plpgsql security definer set search_path = ''
as $$
declare
  item public.payments;
  invitation public.invitations;
  ends_at timestamptz;
begin
  if new_status is null
    or new_status not in ('paid', 'expired', 'failed', 'refunded') then
    raise exception 'Status tidak dikenal'
      using errcode = 'P0001', hint = 'bad_status';
  end if;
  select * into item from public.payments p where p.id = payment for update;
  if not found then
    raise exception 'Pembayaran tidak ditemukan'
      using errcode = 'P0001', hint = 'not_found';
  end if;
  -- Uang uji tidak bisa melunasi tagihan asli, dan jumlahnya harus sama.
  if item.is_sandbox is distinct from sandbox
    or item.amount is distinct from paid_amount then
    raise exception 'Jumlah atau jenis pembayaran tidak cocok'
      using errcode = 'P0001', hint = 'mismatch';
  end if;

  if new_status = 'refunded' then
    -- Masa aktifnya tidak ikut dicabut. Admin yang memutuskan.
    update public.payments set status = 'refunded'
      where id = item.id and status = 'paid' returning * into item;
  elsif new_status in ('expired', 'failed') then
    update public.payments set status = new_status
      where id = item.id and status = 'pending' returning * into item;
  elsif item.paid_at is null then
    select * into invitation from public.invitations i
      where i.id = item.invitation_id for update;
    -- Yang dinonaktifkan admin tidak bisa dihidupkan lagi dengan membayar.
    if found and invitation.status <> 'suspended' then
      -- Sisa waktu, termasuk uji coba, tidak hangus.
      ends_at := greatest(now(), coalesce(invitation.expires_at, now()))
        + make_interval(months => item.months);
      perform set_config('invits.payment_id', item.id::text, true);
      update public.invitations
        set status = 'published', expires_at = ends_at
        where id = invitation.id;
      perform set_config('invits.payment_id', '', true);
    end if;
    update public.payments set
      status = 'paid', paid_at = now(), method = payment_method,
      provider_id = transaction_id, active_until = ends_at,
      applied_at = case when ends_at is not null then now() end
      where id = item.id returning * into item;
  end if;

  select * into item from public.payments p where p.id = payment;
  return item;
end;
$$;

revoke all on function
  public.payment_start(uuid, uuid, int, int, boolean, int),
  public.payment_attach(uuid, text),
  public.payment_settle(uuid, text, int, boolean, text, text)
from public, anon, authenticated;
grant execute on function
  public.payment_start(uuid, uuid, int, int, boolean, int),
  public.payment_attach(uuid, text),
  public.payment_settle(uuid, text, int, boolean, text, text)
to service_role;

commit;
