# Catatan Progres Invits

## Milestone 1: Proyek dan mesin tema

- [x] **Langkah 1: Proyek dan tema Minimalis Elegan**
  - Proyek Next.js, TypeScript, dan Tailwind.
  - Bentuk data undangan (`src/types/invitation.ts`) dan data contoh (`src/data/sample-invitation.ts`).
  - Halaman `/demo/minimalis-elegan`: sampul, nama tamu dari `?to=`, profil mempelai, hitung mundur, daftar acara, dan tombol Google Maps.
  - Foto mempelai masih berupa ilustrasi di `public/demo`.
- [x] **Hubungkan ke Vercel** supaya bisa diuji dari HP.
- [x] **Langkah 2: Lengkapi Minimalis Elegan**
  - [x] 2A: Galeri (tekan untuk memperbesar, geser untuk pindah) dan kisah cinta. Gambar masih ilustrasi.
  - [x] 2B: Amplop digital (salin nomor dan alamat) dan simpan ke kalender (Google Calendar, serta file kalender untuk iPhone). Bank dan nomornya karangan.
  - [x] 2C: Musik latar. Mulai setelah "Buka Undangan", bisa dimatikan, dan berhenti saat tamu pindah aplikasi. Melodinya buatan sendiri lewat `scripts/buat-musik-contoh.py`.
  - [x] 2D: Contoh RSVP dan ucapan. Kiriman hanya tampil sementara dan belum disimpan (Milestone 4).
- [x] **Tambahan: menu bawah** (Mempelai, Acara, Galeri, RSVP, Hadiah). Menu galeri dan hadiah hilang bila datanya kosong. Semua tema memakai komponen yang sama.
- [x] **Langkah 3: Tema Modern Mewah** di `/demo/modern-mewah`. Data dan fiturnya sama dengan Minimalis Elegan, susunannya berbeda.
- [ ] **Langkah 4: Pemeriksaan akhir** kedua tema.

## Catatan

- Halaman `/` masih sementara. Landing page dibuat di Milestone 5.
- Acara contoh bertanggal 11 September 2027. Setelah tanggal itu, hitung mundur demo berganti menjadi pesan terima kasih.
- Alamat demo yang salah menampilkan "Halaman tidak ditemukan", tetapi kode statusnya masih 200, bukan 404. Perlu dibereskan sebelum `/[slug]` dibuat di Milestone 3.
