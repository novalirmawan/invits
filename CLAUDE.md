# Aturan proyek Invits

Platform undangan pernikahan digital. Acuan utama: `PRD.md`. Tanya saya jika ada yang bertentangan atau belum jelas.

## Cara bekerja dengan saya
- Saya pemula. Jelaskan dengan bahasa Indonesia sederhana.
- Saya sering bekerja dari HP lewat sesi cloud. Jangan minta saya menjalankan perintah terminal.
- Kerjakan berurutan per milestone, satu fitur per langkah.
- Jelaskan rencana dulu, lalu tunggu persetujuan saya sebelum menulis kode.
- Tanya dulu sebelum menghapus data atau file.
- Setelah fitur selesai: pastikan build berhasil, commit, catat di `PROGRES.md`, lalu beri cara mengujinya dari HP.

## Teknis
- Next.js, TypeScript, Tailwind, Supabase. Dipasang di Vercel.
- Uji di layar 360-390px dulu, lalu desktop.
- Semua tema memakai struktur data yang sama.
- Simpan perubahan database sebagai file migrasi SQL di repositori.

## Keamanan
- Aktifkan Row Level Security di semua tabel.
- `status`, `trial_started_at`, `expires_at`, `role`, dan `trial_used_at` hanya boleh diubah admin, dijaga di database.
- Hanya ada dua pengecualian:
  - Fungsi server "mulai uji coba", tepat 3 hari dan 1 kali per akun.
  - Server boleh mengaktifkan undangan setelah pembayarannya dipastikan lunas ke penyedia pembayaran. Satu pembayaran hanya dihitung satu kali.
- Jangan tulis kunci rahasia di kode. Beri tahu saya nama variabelnya, saya isi sendiri di Vercel.
- Pakai data contoh, bukan data tamu asli, selama pengembangan.
