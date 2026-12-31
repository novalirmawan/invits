-- Nomor WhatsApp tamu, supaya undangan bisa dikirim tanpa mencari kontak.

begin;

-- Angka saja, diawali kode negara tanpa tanda +. Contoh: 6281234567890.
-- Aturan RLS tabel tamu tetap berlaku: hanya pemilik undangan yang bisa membaca.
alter table public.guests
  add column whatsapp_number text
    check (whatsapp_number ~ '^[1-9][0-9]{7,14}$');

grant update (whatsapp_number) on public.guests to authenticated;

notify pgrst, 'reload schema';

commit;
