# PRD: Invits — Platform SaaS Undangan Pernikahan Mandiri

Dokumen ini adalah **cetak biru resmi (`PRD.md`)** untuk proyek **Invits** berdasarkan keputusan yang sudah dikunci:
- **Nama Brand (Sementara):** **Invits**
- **Model:** Platform mandiri (*Self-Service SaaS*) — pelanggan daftar, mengisi data, dan menerbitkan undangan sendiri.
- **Fokus Awal:** **Pernikahan** (tetapi struktur data tetap disiapkan agar suatu saat mudah diperluas ke khitanan, ulang tahun, atau acara lain tanpa membongkar sistem).
- **Monetisasi Versi 1:** **Uji coba gratis 3 hari otomatis, lalu aktivasi manual** via admin & WhatsApp (pembayaran otomatis ditunda ke v1.1 agar rilis lebih cepat).
- **2 Tema Pertama:** **Minimalis Elegan** (`minimalis-elegan`) dan **Modern Mewah** (`modern-mewah`).

---

## 1. Siapa Pengguna Aplikasi Ini?

1. **Tamu Undangan** (mayoritas membuka dari **HP lewat link WhatsApp**): ingin undangan cepat terbuka, cantik, jelas lokasi & waktunya, mudah kirim RSVP/ucapan, dan mudah menyalin nomor rekening.
2. **Pelanggan / Calon Pengantin (atau WO kecil)**: awam teknologi, ingin bikin undangan lewat formulir sederhana tanpa desain manual, bisa pratinjau langsung di layar HP, dan mudah membagikan link personal ke ratusan tamu.
3. **Admin (Anda sebagai Pemilik Platform)**: ingin mengelola daftar pengguna, status aktif/nonaktif undangan, katalog tema & musik, serta mencegah spam/penyalahgunaan.

---

## 2. Cakupan Fitur MVP (Versi 1 — Wajib Ada)

Prinsip SaaS pemula: **rilis versi sederhana yang benar-benar berfungsi penuh dulu**, baru tambah fitur lanjutan.

### A. Halaman Depan (Landing Page Publik)
- Penjelasan singkat keunggulan platform, **katalog demo tema** (bisa dicoba langsung), perbandingan harga/paket (boleh mode uji coba dulu), FAQ singkat, dan tombol **"Buat Undangan Gratis"**.

### B. Halaman Undangan Publik (`domain.com/[slug]?to=Nama+Tamu`)
- **Preview WhatsApp cantik (Open Graph):** saat link dikirim di WhatsApp, otomatis muncul judul *"The Wedding of [Nama]"* dan foto sampul.
- **Sampul (Cover):** nama tamu otomatis dari URL `?to=`, tombol **"Buka Undangan"** (memicu musik latar agar tidak diblokir browser HP).
- **Profil Mempelai:** foto, nama lengkap/panggilan, nama orang tua, dan link Instagram (opsional).
- **Hitung Mundur (*Countdown*):** menuju acara utama.
- **Daftar Acara Fleksibel:** bisa lebih dari 1 sesi (misal: Akad Nikah, Resepsi, Ngunduh Mantu) lengkap dengan tombol **"Buka Google Maps"** & **"Simpan ke Kalender"**.
- **Galeri Foto** (dibatasi kuota, misal maks. 10 foto di paket awal agar penyimpanan hemat).
- **Kisah Cinta Singkat** (opsional, bisa dinyalakan/dimatikan pelanggan). Setiap cerita berisi foto (opsional), judul, waktu, dan cerita.
- **Amplop Digital:** daftar rekening bank / e-wallet dengan tombol **"Salin Nomor"** + alamat kado fisik (opsional).
- **RSVP & Ucapan Doa:** tamu memilih Hadir / Tidak Hadir / Ragu, jumlah tamu, dan pesan ucapan yang langsung tampil (dengan pembatasan anti-spam sederhana).

### C. Dashboard Pelanggan (Area Mandiri)
- **Daftar / Masuk / Keluar / Lupa Password** (email + password, bisa ditambah Google Login). Email akun dikirim lewat layanan SMTP sendiri, karena email bawaan Supabase hanya untuk anggota tim proyek.
- **Formulir Bertahap (*Wizard*):** daripada 1 halaman panjang yang bikin pusing, isi data dibagi per langkah:
  1. Info Dasar: nama, link undangan (`slug` unik), tema, musik (musik bawaan atau unggah lagu sendiri, dan lagunya mulai dari menit/detik ke berapa), serta kata pembuka dan penutup
  2. Mempelai: data kedua mempelai (wajib) dan kisah cinta
  3. Acara: jadwal dan Maps (wajib)
  4. Foto & Galeri (boleh dilewati)
  5. Amplop & Kado (boleh dilewati)
  6. Preview: melihat hasilnya sebelum terbit
  7. Terbitkan uji coba 3 hari. Setelah terbit, halaman ini menjadi Status Undangan: masa aktif, pembayaran, dan hapus undangan
- **Tamu & Bagikan:** link umum untuk grup, daftar tamu, dan pengiriman lewat WhatsApp.
- **Ringkasan:** halaman pertama editor. Sebelum terbit berisi daftar langkah dan satu tombol ke langkah berikutnya, setelah terbit berisi Tamu & Bagikan, Status Undangan, RSVP, Preview, dan Ubah Isi Undangan.
- **Pratinjau Langsung (*Live Preview*):** pelanggan bisa melihat tampilan HP & desktop sebelum menerbitkan undangan.
- **Manajemen Tamu & Kirim WhatsApp:** tambah nama tamu satu-satu atau tempel banyak nama sekaligus → otomatis jadi link personal `?to=...` + tombol kirim pesan template ke WhatsApp. Nomor WhatsApp tamu boleh diisi supaya chat-nya langsung terbuka, dan bisa diubah kapan saja.
- **Unduh ke Excel:** daftar tamu dan RSVP, hanya untuk pemilik undangan.
- **Unggah daftar tamu dari Excel:** format kosong bisa diunduh, dan isinya diperiksa dulu sebelum disimpan.
- **Rekap RSVP & Moderasi Ucapan:** lihat total tamu hadir/tidak hadir dan sembunyikan/hapus ucapan yang tidak pantas.

### D. Panel Admin Pemilik Platform
- Daftar semua pengguna & undangan beserta statusnya (`draft`, `published`, `suspended`, `expired`).
- Tombol cepat ubah status paket / aktifkan undangan (sangat berguna di awal sebelum pembayaran otomatis dipasang).
- Kelola daftar **tema** dan **musik bawaan** (supaya pelanggan tinggal pilih).

---

## 3. Fitur yang Sengaja Ditunda (Agar Tidak Kewalahan)

Jangan masukkan fitur ini ke Versi 1 — catat untuk Versi 1.1 ke atas:
- **Payment Gateway otomatis (sedang dikerjakan di Milestone 6, memakai Midtrans)** — di v1 bisa memakai mode Gratis/Uji Coba atau aktivasi manual via konfirmasi WhatsApp sampai alur utama terbukti nyaman.
- **Editor drag-and-drop bebas ala Canva** — terlalu rumit & rawan rusak di HP; formulir terstruktur + pilihan tema jauh lebih rapi, cepat, dan ramah pemula.
- **QR Code tiket & scanner check-in hari-H**.
- **Custom domain per pelanggan** (misal `andi-siti.com`).
- **Multi-acara selain pernikahan** (khitanan, ulang tahun, seminar) — fondasi datanya sudah siap, tapi UI-nya dibuat setelah pernikahan stabil.
- **Video background berat** & multi-bahasa otomatis.

---

## 4. Rancangan Data Skalabel (Versi Bahasa Awam)

Rancangan tabel database di **Supabase** ini memastikan data setiap pelanggan **terpisah rapi**, mendukung **banyak tema**, dan siap **multi-acara** di masa depan:

```mermaid
erDiagram
    PROFILES ||--o{ INVITATIONS : owns
    THEMES ||--o{ INVITATIONS : styles
    MUSIC_TRACKS ||--o{ INVITATIONS : plays
    INVITATIONS ||--o{ EVENTS : has
    INVITATIONS ||--o{ GALLERY_ITEMS : contains
    INVITATIONS ||--o{ GIFT_ACCOUNTS : lists
    INVITATIONS ||--o{ GUESTS : invites
    INVITATIONS ||--o{ RSVPS : receives
```

| Tabel | Menyimpan Apa? | Kenapa Penting untuk Skalabilitas? |
| :--- | :--- | :--- |
| `profiles` | Akun pengguna, nama, role (`user` / `admin`), `trial_used_at` | Membedakan pelanggan biasa dengan pemilik platform. |
| `themes` | Kode tema (`minimalis-elegan`, `modern-mewah`, `floral-garden`, `tradisional-sunda`, dll.), nama, status aktif | Tambah tema baru cukup tambah baris & 1 komponen desain. |
| `theme_demos` | Undangan yang menjadi isi demo sebuah tema | Setiap tema punya nama, foto, acara, dan musik contoh sendiri, diedit admin dengan editor undangan yang sama. |
| `music_tracks` | Judul lagu, link audio bawaan, status aktif | Hemat storage & aman dari file audio rusak/kebesaran. |
| `invitations` | Pemilik (`user_id`), `slug`, `event_type` (default `wedding`), `theme_id`, `music_id`, lagu unggahan sendiri (opsional), data mempelai, judul/cover, `status`, `trial_started_at`, `expires_at` | Kolom `event_type` & `theme_id` membuat aplikasi siap dipakai untuk acara & tema baru di masa depan. |
| `events` | Nama sesi (Akad/Resepsi), tanggal, jam, lokasi, link Google Maps | Mendukung 1, 2, 3, atau lebih sesi acara per undangan. |
| `gallery_items` | Link foto terkompresi, caption, urutan tampil | Mudah membatasi kuota foto per paket gratis/berbayar. |
| `gift_accounts` | Jenis (Bank/E-Wallet/Alamat), nama pemilik, nomor rekening | Mendukung lebih dari 1 rekening atau alamat kirim kado. |
| `guests` | Nama tamu, grup/tag (Keluarga/Kantor), nomor WhatsApp (opsional, hanya terlihat pemilik undangan), status kirim WA | Fondasi fitur generator link WA & nanti QR Code check-in. |
| `rsvps` | `guest_id` (opsional, terhubung ke `guests`), nama pengirim, status hadir, jumlah tamu, ucapan, status tampil | Terpisah dari daftar tamu agar tamu tanpa daftar pun tetap bisa mengisi. |

> [!NOTE]
> Saat nanti masuk tahap monetisasi otomatis, cukup tambahkan 2 tabel baru (`plans` dan `orders`) tanpa menyentuh tabel undangan yang sudah berjalan.

---

## 5. Peta Halaman Aplikasi (Sitemap)

| Alamat URL | Siapa yang Mengakses? | Fungsi |
| :--- | :--- | :--- |
| `/` | Umum | Landing page + katalog demo tema |
| `/demo/[themeSlug]` | Umum | Demo undangan dengan data contoh, bisa berbeda untuk tiap tema |
| `/login` & `/register` | Umum / Pelanggan | Masuk dan daftar akun baru |
| `/forgot-password` & `/reset-password` | Umum / Pelanggan | Meminta dan membuat password baru |
| `/privacy` & `/terms` | Umum | Kebijakan privasi dan syarat layanan |
| `/dashboard` | Pelanggan | Daftar undangan milik sendiri + ringkasan RSVP |
| `/dashboard/invitations/new` | Pelanggan | Wizard membuat undangan baru |
| `/dashboard/invitations/[id]` | Pelanggan | Edit data, tema, acara, galeri, amplop, publikasi |
| `/dashboard/invitations/[id]/guests` | Pelanggan | Kelola tamu & kirim link WhatsApp |
| `/dashboard/invitations/[id]/rsvp` | Pelanggan | Rekap kehadiran & moderasi ucapan |
| `/admin` | Admin saja | Pantau user, aktifkan/nonaktifkan undangan, kelola tema & musik |
| `/[slug]` | Publik / Tamu | Halaman undangan pernikahan asli (termasuk `?to=Nama+Tamu`) |

---

## 6. Aturan Khusus SaaS (Wajib Dijaga AI)

1. **Perlindungan URL Sistem (*Reserved Slugs*):**
   Pelanggan **tidak boleh** memilih slug seperti `admin`, `login`, `register`, `dashboard`, `demo`, `api`, `pricing`, `faq`, `terms`, `privacy`, `forgot-password`, `reset-password`, atau slug yang sudah dipakai orang lain.
2. **Keamanan Data Antar-Pelanggan (Supabase RLS):**
   - Pelanggan A **hanya boleh** membaca/mengubah undangan, tamu, foto, dan RSVP miliknya sendiri.
   - Kolom `status`, `trial_started_at`, dan `expires_at` di `invitations` serta `role` dan `trial_used_at` di `profiles` **hanya boleh diubah admin**, kecuali lewat fungsi server "mulai uji coba" yang selalu memberi tepat 3 hari dan hanya 1 kali per akun. Larangan ini dijaga di database, bukan hanya di tampilan.
   - Halaman publik `/[slug]` hanya menampilkan undangan berstatus `published` yang belum melewati `expires_at` (bukan `draft`/`suspended`/`expired`) dan **tidak pernah** membocorkan daftar tamu pribadi atau email pemilik.
3. **Batas Unggahan & Anti-Spam:**
   - Foto dibatasi JPG/PNG/WebP, maks. 2 MB per file (lebih baik dikompres otomatis di browser sebelum unggah).
   - Lagu unggahan pelanggan dibatasi MP3/M4A, maks. 10 MB, dan 1 lagu per undangan. Pelanggan wajib menyatakan berhak memakai lagunya, dan waktunya dicatat. Nanti hanya untuk pengguna berbayar. Titik mulai lagu (menit/detik) bisa dipilih untuk musik bawaan maupun unggahan, dan lagu diulang dari titik itu.
   - File lagu dan foto lama dihapus saat diganti.
   - Pelanggan bisa menghapus undangannya sendiri dengan mengetik alamatnya. Semua isi, foto, dan lagunya ikut terhapus.
   - Formulir RSVP & ucapan diberi batas panjang teks dan jeda kirim sederhana (*rate limit*) untuk mencegah spam. Batas ini diperiksa di server.
   - Publik hanya bisa membaca ucapan yang berstatus tampil. Ucapan yang disembunyikan tidak boleh ikut terkirim ke browser tamu.
   - Bila `guest_id` dikenali, kiriman RSVP berikutnya memperbarui yang lama supaya jumlah hadir tidak dobel.
4. **Satu Mesin Render, Banyak Tema:**
   Semua tema menerima struktur data yang **sama persis**. Mengganti tema dari dashboard tidak pernah menghapus atau mengubah data mempelai.
5. **Mobile-First & Ringan:**
   Karena mayoritas dibuka dari HP (sering dari in-app browser WhatsApp), uji selalu di layar lebar 360px–390px, ukuran font terbaca jelas, dan musik baru berbunyi setelah tombol **"Buka Undangan"** diklik.
6. **Validasi Paket di Server:**
   Nanti saat ada paket berbayar, aturan kuota (misal batas foto, masa aktif, tema premium, unggah lagu sendiri) wajib dicek di server/database — bukan hanya disembunyikan tombolnya di tampilan browser.
7. **Pembayaran Otomatis (Milestone 6, Midtrans):**
   - Pengecualian kedua dari aturan "hanya admin yang mengubah status": server boleh mengaktifkan undangan setelah memastikan pembayarannya lunas **langsung ke Midtrans**, bukan dari pengakuan browser. Pelanggan tetap tidak bisa mengubahnya sendiri.
   - Satu pembayaran hanya menambah masa aktif satu kali, dan jumlahnya harus sama dengan tagihan.
   - Masa aktif baru ditambahkan ke sisa waktu yang ada, termasuk sisa uji coba.
   - Undangan yang dinonaktifkan admin tidak bisa dibayar atau dihidupkan lagi dengan membayar.
   - Selama mode uji, hanya akun admin yang bisa membayar, karena uangnya tidak asli.
   - Pengembalian uang dilakukan manual oleh admin. Catatan pembayaran tetap disimpan walau undangannya dihapus.

---

## 7. Arah Desain 2 Tema Pertama (Invits v1)

Kedua tema menerima **struktur data yang sama persis** agar pelanggan bisa berganti tema kapan saja tanpa kehilangan data:

| Tema | Kode (`themeSlug`) | Karakter Visual | Warna & Tipografi Utama |
| :--- | :--- | :--- | :--- |
| **Minimalis Elegan** | `minimalis-elegan` | Bersih, lapang (*whitespace*), lembut, cocok untuk pernikahan intimate / garden / modern | Latar putih gading (`#FAF8F5`), teks arang hangat (`#2B2926`), aksen hijau sage/champagne lembut; font judul serif halus + teks isi sans-serif rapi. |
| **Modern Mewah** | `modern-mewah` | Kontras tinggi, editorial, berkelas, cocok untuk resepsi ballroom / malam hari | Latar hitam obsidian (`#121210`) atau charcoal pekat (`#1B1B18`), teks krem hangat (`#F4EFE6`), aksen emas lembut (`#C6A769`); font judul editorial serif + teks isi sans-serif bersih. |
| **Floral Garden** (tambahan) | `floral-garden` | Romantis, penuh bunga, pembuka berlapis menembus gerbang taman | Latar krem (`#FBF4EA`), cokelat bata (`#7D412D`), hijau daun (`#5D6B45`), aksen emas (`#C39A56`); nama bertulisan tangan + teks isi serif. |
| **Tradisional Sunda** (tambahan) | `tradisional-sunda` | Hangat dan meriah, pembuka 3D menyusuri jembatan menuju rumah adat Sunda | Latar krem (`#FEF5E4`), kayu jati (`#6B3312`), emas (`#C07F2C`), hijau daun; nama bertulisan tangan + teks isi serif. |
| **The Burgundy Heirloom** (tambahan) | `the-burgundy-heirloom` | Mewah dan romantis, sampul berupa amplop beludru yang dibuka menuju aula bertirai dan rumah besar | Gading (`#FDF7EC`), marun (`#5C0C1C`), emas (`#B98634`); nama bertulisan tangan + teks isi serif. |
| **The Golden Reel** (tambahan) | `the-golden-reel` | Kisah cinta sebagai film lama: sampul kertas sobek, lalu satu foto dicopot dan membesar menjadi adegan proyektor dengan pita film berisi foto pasangan | Kertas sepia (`#DCAE88`), cokelat tua (`#43230F`), emas (`#A8722C`); nama bertulisan tangan + teks isi serif. |
| **Ethereal Bloom** (tambahan) | `ethereal-bloom` | Latar sampulnya ternyata sayap kupu-kupu: kamera mundur, kupu-kupu terbang di atas air mancur, lalu gapura berbunga dan tirai masuk | Merah muda dan ungu muda (`#F9E6EF`), merah anggur tua (`#5E0C2A`), emas (`#B57A45`); nama bertulisan tangan + teks isi serif. |

---

## 8. Alur Gratis Uji Coba & Aktivasi Manual (v1)

1. Pelanggan daftar akun gratis di **Invits** dan membuat undangan (status awal: `draft` — sudah bisa dilihat lewat pratinjau pribadi).
2. Saat siap dibagikan ke tamu, pelanggan menekan tombol **"Terbitkan Uji Coba 3 Hari"**. Undangan langsung aktif: server mengisi `status = published`, `trial_started_at` = sekarang, dan `expires_at` = 3 hari (72 jam) kemudian.
   - Uji coba hanya **1 kali per akun**, diperiksa di server. Menghapus lalu membuat undangan baru tidak memberi uji coba lagi.
   - Dashboard menampilkan sisa waktu uji coba dan tombol **"Aktifkan via WhatsApp Admin"** dengan pesan otomatis berisi nama & link undangan.
3. Setelah 3 hari tanpa aktivasi, `/[slug]` otomatis berhenti tampil dan tamu melihat pesan sopan bahwa undangan sedang tidak aktif. **Data pelanggan tidak dihapus** dan tetap bisa diedit di dashboard.
4. Admin membuka `/admin`, memverifikasi transfer manual (bila berbayar), lalu menekan **1 tombol "Aktifkan Undangan"** (`status = published` + set `expires_at` baru). Undangan kembali tampil di link yang sama.

---

## 9. Urutan Milestone Pengerjaan (Siap Dieksekusi Bareng AI)

Ikuti aturan di `CLAUDE.md` dan selesaikan berurutan:

- [ ] **Milestone 1 — Proyek & Mesin Tema (Data Contoh):** setup Next.js + Tailwind, definisi tipe data pernikahan standar, dan buat tema **Minimalis Elegan** (`/demo/minimalis-elegan`) & **Modern Mewah** (`/demo/modern-mewah`) lengkap dengan `?to=Nama+Tamu`.
- [ ] **Milestone 2 — Supabase, Login & Database:** setup tabel sesuai Bab 4, aktifkan RLS, buat `/register`, `/login`, lupa password, dan `/dashboard` kosong. Uji bahwa akun A tidak bisa membaca data akun B.
- [ ] **Milestone 3 — Wizard Pembuatan Undangan & Upload Foto:** pelanggan bisa membuat undangan baru, memilih tema & musik, mengisi profil/acara/rekening, unggah foto, dan menerbitkan uji coba 3 hari. Undangan yang aktif tampil di `/[slug]` lengkap dengan Open Graph WhatsApp.
- [ ] **Milestone 4 — Interaksi Tamu (RSVP, Ucapan & Generator Link WA):** tamu bisa RSVP/ucapan dari `/[slug]`; pelanggan bisa kelola tamu, generate link WA, dan moderasi ucapan.
- [ ] **Milestone 5 — Landing Page Invits, Panel Admin (Aktivasi Manual) & Deploy:** rapikan `/`, buat `/privacy` dan `/terms`, buat `/admin` dengan tombol aktifkan/nonaktifkan undangan, uji menyeluruh dari HP & akun berbeda (uji keamanan data antar-akun), lalu publikasikan ke domain asli.
- [ ] **Milestone 6 (v1.1) — Pembayaran Otomatis & Paket:** integrasi Midtrans/Xendit (QRIS/VA) + masa aktif otomatis.
