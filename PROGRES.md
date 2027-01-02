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
- [x] **Langkah 4: Pemeriksaan akhir** kedua tema: nama panjang, data kosong, acara lewat, kontras, pembaca layar, dan kecepatan.

## Milestone 2: Supabase, akun, dan database

- [x] **2A: Rancangan database.** Migrasi di `supabase/migrations`, uji keamanan di `supabase/tests` (dijalankan dengan `jalankan.sh` di PostgreSQL lokal). 
- [x] **2B: Menghubungkan Supabase** dan Vercel (dikerjakan pemilik proyek).
- [x] **2C: Daftar, masuk, keluar,** dan dashboard kosong. Diuji dengan layanan akun Supabase asli di komputer pengembang, termasuk akun B mencoba membuka data akun A.
- [x] **2D: Lupa password.** Halaman `/forgot-password` dan `/reset-password`. Setelah diganti, akun dikeluarkan dari semua perangkat.
- [x] **2E: Uji keamanan** di Supabase asli dengan dua akun, dan pemilik dijadikan admin (dijalankan dan dikonfirmasi pemilik). SQL-nya di `supabase/tests/uji-di-supabase.sql`, bisa dijalankan ulang kapan saja.
- [x] **SMTP sendiri** sudah dipasang di langkah 5E (Resend). Login Google ditunda.

## Milestone 3: Membuat undangan

Keputusan: galeri maksimal 10 foto (dijaga database), foto beralamat acak yang sulit ditebak, alamat link boleh diubah setelah terbit dengan peringatan, dan RSVP baru tampil di undangan asli pada Milestone 4.

- [x] **3A: Undangan baru.** Nama, alamat link, tema, dan musik, plus daftar undangan di dashboard.
- [x] **3B: Data mempelai,** kata pembuka dan penutup, dan kisah cinta (maksimal 10 cerita). Ada menu langkah di halaman edit.
- [x] **3C: Jadwal acara.** Maksimal 10 acara, urut menurut waktu, dengan satu acara utama. Lokasi dipilih di peta OpenStreetMap atau lewat link Google Maps.
- [x] **3D: Pratinjau.** Undangan dengan data asli, ukuran HP dan desktop, hanya untuk pemiliknya. Foto masih ilustrasi sampai 3E.
- [x] **3E: Foto.** Foto sampul, foto mempelai, dan galeri maksimal 10 foto. Foto dikecilkan di HP jadi JPG paling panjang 1600px. **Jalankan `20261225000000_foto.sql` di Supabase.**
- [x] **Tambahan: musik sendiri.** MP3 atau M4A sampai 10 MB, satu lagu per undangan, dengan pernyataan hak cipta. **Jalankan `20261225010000_musik_sendiri.sql` di Supabase.**
- [x] **3F: Amplop digital.** Rekening bank, e-wallet, dan alamat kado, maksimal 10. Nomor dibersihkan jadi angka saja sebelum disimpan.
- [x] **3G: Terbitkan.** Uji coba tepat 72 jam dan 1 kali per akun, halaman undangan untuk tamu, pratinjau WhatsApp, dan tombol "Aktifkan via WhatsApp Admin". **Jalankan `20261225020000_terbitkan.sql` di Supabase** dan isi `ADMIN_WHATSAPP` di Vercel.
- [x] **3H: Pemeriksaan akhir.** Alur penuh dari daftar sampai terbit di kedua tema, dan upaya curang (uji coba dua kali, membuka atau mengubah milik orang lain). Celah yang ditutup: jumlah undangan (10 per akun, kecuali admin), acara, dan amplop (10 per undangan) sekarang dijaga database. **Jalankan `20261225030000_batas_jumlah.sql` di Supabase.** Nilai Lighthouse undangan asli: kecepatan 98, aksesibilitas 100.

## Milestone 4: Interaksi tamu

Keputusan: link pribadi berisi kode pendek supaya jawaban tidak ganda, tamu tanpa kode tetap bisa mengisi, nomor WhatsApp tamu tidak disimpan, ucapan langsung tampil tanpa persetujuan, dan maksimal 1.000 tamu per undangan.

- [x] **4A: RSVP asli.** Jawaban tersimpan dan bisa diubah dari HP yang sama. Ucapan tampil 20 sekaligus. Spam dibatasi di database: 20 kiriman per 10 menit dari satu alamat internet, dan 2.000 jawaban per undangan. **Jalankan `20261225040000_rsvp.sql` di Supabase.**
- [x] **4B: Rekap dan ucapan.** Menu RSVP di dashboard: jumlah jawaban dan orang, saringan, 30 jawaban per halaman, serta sembunyikan dan hapus. Daftar undangan menampilkan jumlah orang yang akan datang.
- [x] **4C: Daftar tamu.** Satu kotak untuk satu atau banyak nama, dengan grup, pencarian, ubah, dan hapus. Maksimal 1.000 tamu per undangan, dijaga database. **Jalankan `20261225050000_daftar_tamu.sql` di Supabase.**
- [x] **4D: Kirim WhatsApp.** Setiap tamu punya link pribadi berkode (`?to=...&k=...`), tombol **Kirim**, dan tanda sudah dikirimi. Kalimat pesannya bisa diubah. Jawaban dengan kode yang sama selalu memperbarui satu jawaban. **Jalankan `20261225060000_kirim_whatsapp.sql` di Supabase.**
- [x] **4E: Pemeriksaan akhir.** Semua uji lama dijalankan ulang, ditambah spam serentak, satu link dijawab 8 HP bersamaan, nama kembar, dan upaya membaca atau mengubah tamu orang lain. Tidak ada celah baru. `uji-di-supabase.sql` sekarang berisi 45 pemeriksaan. Nilai Lighthouse dengan 1.500 jawaban: kecepatan 95-96, aksesibilitas 100.

## Tampilan: halaman depan

Keputusan: gaya "Modern Luxury Minimalist" sesuai spesifikasi pemilik (gading, cokelat tua, champagne; Cormorant Garamond dan DM Sans). Teks hanya menyebut pernikahan. Tema yang belum ada diberi label "Segera hadir". Harga dan testimoni ditandai sebagai contoh. FAQ, harga, dan galeri tema jadi bagian di halaman depan dulu.

- [x] **L1:** logo, menu atas, pembuka, galeri tema dengan saringan kategori, dan footer.
- [x] **L2:** fitur, cara kerja, harga, testimoni, FAQ, dan ajakan terakhir. Foto pemilik sudah dipasang, juga sebagai foto sampul di kedua demo.
- [x] **L3:** animasi halus saat digulir (CSS saja, mati kalau pengguna memilih kurangi gerakan), gambar bagikan `public/landing/bagikan.jpg`, ikon situs, dan pemeriksaan akhir. Lighthouse: kecepatan 98, lainnya 100.
- [x] **Harga:** satu paket, Essential Rp49.000 untuk 6 bulan per undangan dengan semua fitur yang ada. Premium dan Exclusive "Segera hadir", tanpa harga. Ubah di `src/data/price.ts`.
- [x] **Testimoni asli:** nama, cerita, dan foto dari pemilik. Pemilik menyatakan ketiganya dari pelanggan asli (28 Desember 2026), jadi label "Contoh" dilepas. Testimoni karangan harus diberi `isExample` di `src/data/landing.ts`.
- [x] **D1: Akun.** Daftar, masuk, lupa password, dan password baru memakai gaya merek, dengan foto di layar lebar. Warna, huruf, dan tombol dashboard ikut berubah, susunannya belum.
- [x] **D2: Dashboard.** Kartu undangan dengan foto sampul, status, sisa hari, tanggal acara, ringkasan RSVP, dan tombol sesuai status.
- [x] **D3: Menu edit.** Sembilan menu dalam dua kelompok, dengan tanda yang sudah terisi. Di HP berupa satu tombol yang menempel di atas, di laptop berupa menu samping.
- [x] **D4: Halaman isian.** Semua halaman edit memakai kartu, tombol, dan kotak pesan yang sama. Tombol simpan menempel di bawah layar saat ada perubahan. Pilihan tema bergambar, dan halaman "tidak ditemukan" ikut dirapikan.

**Mempercantik kedua tema undangan** (animasi elegan saat menggulir dan menekan, tampilan tetap jelas)
- [x] **T1: Minimalis Elegan.** Sampul dengan foto gapura dan ranting yang tumbuh, kartu acara berbentuk gapura, galeri dengan foto utama besar, amplop berlipat, dan animasi saat menggulir, menekan tombol, serta mengirim RSVP.
- [x] **T2: Modern Mewah.** Wajah di sampul terlihat, nama menumpang di foto mempelai, foto sampul menjadi latar hitung mundur, galeri selebar layar, tulisan naik per kata, serta cincin dan garis emas yang tergambar.
- [x] **T3: Pemeriksaan akhir.** Nama sangat panjang, tanpa foto, 1 sampai 10 foto, 3 acara, dan acara yang sudah lewat lolos di 320px sampai 1280px. Kecepatan 98-99 dan aksesibilitas 100 (simulasi HP). Gambar tema di halaman depan dan gambar pratinjau link diperbarui.
- [x] **T4: Bagian pembuka** selayar penuh setelah "Buka Undangan". Minimalis Elegan: lingkaran daun dengan inisial pasangan. Modern Mewah: foto pertama galeri (atau foto sampul, atau cincin emas kalau tanpa foto) dengan nama dan tanggal seperti judul film.
- [ ] Gambar laptop masih gambaran. Sesuaikan setelah dashboard dirapikan.

## Milestone 5: Admin dan peluncuran

Keputusan: masa aktif dipilih saat mengaktifkan (1, 3, 6, 12 bulan, atau tanggal sendiri) dan menambah sisa waktu, admin tidak bisa membaca tamu dan RSVP pelanggan, menghapus undangan tidak mengembalikan uji coba, dan pembayaran tetap manual.

- [x] **5A: Aktivasi undangan.** `/admin` khusus admin: cari undangan (nama, link, atau email), saring status, aktifkan, perpanjang, dan nonaktifkan. Setiap perubahan tercatat di tabel `activation_log` oleh database.
- [x] **Kecepatan pindah halaman.** Server Vercel dipindah ke Singapura (`vercel.json`), data satu halaman dibaca bersamaan, dan hati Invits digambar sebagai animasi tunggu di dashboard, admin, dan undangan tamu.
- [x] **5B: Pengguna, tema, dan musik.** `/admin/pengguna` berisi daftar pengguna dan jumlah undangannya. `/admin/katalog` untuk menyembunyikan tema dan musik (undangan yang sudah memakainya tidak berubah), serta menambah, mengganti judul, dan menghapus musik bawaan.
- [x] **5C: Hapus undangan** di bagian bawah Info dasar, dengan mengetik alamatnya. Foto, lagu, acara, amplop, tamu, dan RSVP ikut terhapus, dan jatah uji coba tidak kembali.
- [x] **5D: Privasi dan syarat** di `/privacy` dan `/terms`, dengan link di footer dan halaman daftar. Isinya masih draf (`src/data/legal.ts`) dan perlu diperiksa orang yang paham hukum sebelum dibuka untuk umum. Kontak umum ada di `src/data/contact.ts`.
- [x] **5E: Domain dan email.**
  - [x] Domain `invits.net` (dibeli di Dewaweb, DNS diatur di Vercel). `www.invits.net` diarahkan ke sana, dan `invits-beige.vercel.app` tetap aktif.
  - [x] Alamat situs di Supabase (Authentication, URL Configuration).
  - [x] Pengirim email Resend (`noreply@invits.net`) dan sambungannya ke Supabase. Paket gratis: 100 email per hari, 3.000 per bulan.
  - [x] Email konfirmasi dan lupa password bergaya Invits di `supabase/templates/`. Isinya ditempel pemilik di Supabase, jadi perubahan di file ini tidak otomatis terpasang. Resend sudah disebut di kebijakan privasi.
  - [x] Uji daftar dan lupa password dengan email lain (oleh pemilik).
  - [x] Pemeriksaan akhir diulang setelah domain terpasang: keamanan antar-akun, alur penuh, dan halaman di https://invits.net.
- [x] **5F: Pemeriksaan akhir** sebelum domain. Akses silang antar-akun diuji di semua tabel, fungsi, file, dan halaman, begitu juga alur dari daftar sampai diaktifkan admin. Header pengaman ditambahkan di `next.config.ts`. Ulangi singkat setelah 5E.

## Catatan

- Animasi undangan: tandai elemen dengan `data-muncul`, gerakannya ada di `src/components/invitation/animations.css` dan `theme.css` tiap tema. CSS itu harus diimpor dari `globals.css`, bukan dari komponen, supaya undangan tidak mengunduh huruf tema lain. Semua animasi mati kalau tamu memilih "kurangi gerakan".
- Gaya bersama dashboard ada di `src/components/form-styles.ts`. Tema baru perlu gambar `public/landing/tema-<id>.webp` dan didaftarkan di `themeCovers` (`basics-form.tsx`).
- Halaman Invits selalu dibuka di tab yang sama, supaya tombol kembali di HP berfungsi. Tab baru hanya untuk situs lain, misalnya WhatsApp dan Google Maps, dan untuk alamat undangan di kartu dashboard (permintaan pemilik).
- Huruf dan warna merek dipasang lewat `brandClass` di `src/components/brand/fonts.ts`, per kelompok halaman. Jangan dipasang di layout utama, supaya undangan tamu tetap ringan.
- Isi halaman depan diatur di `src/data/landing.ts`. Gambar `public/landing/tema-*.webp` adalah tangkapan layar sampul demo (360x760, dua kali lipat). Ambil ulang setelah tampilan tema berubah.
- Acara contoh bertanggal 11 September 2027. Setelah tanggal itu, hitung mundur demo berganti menjadi pesan terima kasih.
- Alamat tamu `/<slug>` diarahkan `proxy.ts` ke `src/app/(layar)/tamu/<tema>/[slug]`. Dengan begitu tamu hanya mengunduh huruf satu tema, dan alamat yang tidak ada mendapat kode 404 yang benar. Tema baru perlu halaman di `demo`, `pratinjau`, dan `tamu`.
- Halaman baru satu kata seperti `/faq` harus masuk daftar alamat terlarang di database (`invitations_slug_reserved`), supaya tidak bentrok dengan undangan.
- Undangan yang masa aktifnya habis tetap tertulis `published` di database. Pakai `getLiveStatus()` di `src/lib/invitation-status.ts` untuk status sebenarnya.
- Next.js menyimpan halaman yang ditinggalkan di latar. Suara, video, atau pengatur waktu harus dihentikan di fungsi pembersih `useEffect`, seperti di `use-background-music.ts`.
- Pengunjung tanpa akun sengaja tidak bisa membaca tabel undangan. Mereka hanya lewat fungsi `get_public_invitation()`. RSVP lewat `submit_rsvp()` dan `get_public_wishes()`.
- Alamat situs harus terdaftar di Supabase (Authentication, URL Configuration). Ganti juga di sana saat domain asli dipasang.
- `proxy.ts` memperbarui sesi hanya di `/dashboard`, `/admin`, `/login`, dan `/register`. Halaman lain yang membaca akun harus ditambahkan di sana.
- Saat menguji sesi kedaluwarsa, pakai masa berlaku di atas 90 detik. Di bawah itu Supabase selalu menganggap sesi habis.
- Link lupa password memakai alur "implicit" (token di belakang tanda `#`), supaya bisa dibuka di browser mana pun tanpa mengubah template email Supabase.
- Admin boleh membaca undangan semua orang lewat RLS. Halaman dashboard harus selalu menyaring `user_id` sendiri (lihat `src/lib/invitations.ts`).
- React mengosongkan formulir setelah `action` selesai, termasuk pilihan radio dan select. Formulir edit mengirim sendiri lewat `onSubmit` (lihat `basics-form.tsx`).
- Hapus undangan: file di penyimpanan dihapus dulu, baru undangannya, karena izinnya ikut hilang. Tempat penyimpanan baru harus ditambahkan di `delete-action.ts`.
- Aktivasi hanya lewat fungsi `admin_activate_invitation()` dan `admin_suspend_invitation()`. Halaman baru di `/admin` harus memanggil `requireAdmin()` dari `src/lib/admin.ts`, dan fungsi database baru untuk admin harus memanggil `private.require_admin()`.
- Kolom `content` bisa ditulis bebas oleh pemiliknya lewat API. Selalu baca lewat `readContent()` di `src/lib/invitation-content.ts`, termasuk nanti di `/[slug]`.
- Tabel `events` juga bisa ditulis pemiliknya lewat API. Saat ditampilkan ke tamu, periksa lagi link petanya dengan `parseMapsUrl()`. Kalau kosong, buat pencarian peta dari nama tempat dan alamat.
- Titik peta disimpan di `maps_url` sebagai link Google Maps berisi koordinat (`toPinUrl()`), jadi tidak ada kolom baru. Alamat layanan petanya ada di `src/lib/map-provider.ts`.
- Kebijakan privasi menyebut semua layanan pihak lain dan data yang disimpan. Perbarui kalau ada layanan atau data baru (misalnya pengirim email). Layanan gratis OpenStreetMap punya batas pemakaian wajar, jadi ganti penyedia kalau pelanggan sudah ramai.
- Data dari database diubah jadi bentuk data tema lewat `buildInvitation()` di `src/lib/build-invitation.ts`. Pakai fungsi yang sama untuk `/[slug]` (3G), dan `getMissingItems()` untuk memeriksa kelengkapan sebelum terbit.
- Setiap tema punya halaman pratinjau sendiri di `src/app/(layar)/dashboard/pratinjau/[id]/`, supaya hanya huruf tema itu yang diunduh. Tambahkan juga di sana saat membuat tema baru.
- RSVP dikirim browser tamu langsung ke Supabase (`src/lib/rsvp-api.ts`), bukan lewat server kita, supaya database melihat alamat internet tamu yang asli. Demo dan pratinjau memakai formulir yang sama tanpa menyimpan.
- Foto disimpan di bucket publik `photos` dengan alamat `<id undangan>/<id acak>.jpg`. Database menjaga pemilik folder, bentuk alamat, 2 MB per file, 10 foto galeri, dan 30 file per undangan.
- Foto diperkecil lagi oleh Vercel lewat `next/image`, yang punya jatah bulanan di paket gratis. Pantau pemakaiannya saat pelanggan mulai ramai.
- Tombol di sampul tema harus `relative`, supaya tidak tertutup foto sampul.
- Izin unggah musik diatur di satu fungsi database: `private.can_upload_music()`. Saat paket berbayar dibuat (Milestone 6), ganti isinya, lalu kunci juga tampilannya di `music-upload.tsx`.
- Lagu dikirim browser langsung ke Supabase dengan izin sekali pakai, karena Vercel membatasi kiriman ke server sekitar 4,5 MB.
- Untuk Milestone 5: sebut tanggung jawab hak cipta lagu di syarat layanan.
- Kolom dengan saran memakai `suggest-field.tsx`, bukan `<datalist>`, karena bentuk dan cara membuka `<datalist>` berbeda di setiap browser.
- Supabase mengirim paling banyak 1.000 baris untuk setiap permintaan. Data yang bisa lebih banyak harus diambil bertahap, seperti di `src/lib/rsvp-recap.ts`.
- Server Vercel (`regions` di `vercel.json`) harus dekat dengan wilayah Supabase. Kalau Supabase dipindah, ubah keduanya.
- Halaman edit baru: baca data tabel lain lewat `withMyInvitation()` supaya tidak bergantian. Kalau hanya perlu id akun, pakai `requireUser()`, bukan `getCurrentUser()` yang membaca database.
- Animasi tunggu: `LogoLoader` untuk halaman (lewat `loading.tsx`), `LinkPending` di dalam `<Link>` untuk saringan yang tidak berpindah halaman.
- Musik bawaan yang diunggah admin disimpan di `music/bawaan/`, dan alamatnya di database tanpa nama server. Tampilkan lewat `resolveTrackUrl()`.
- Halaman depan menyimpan daftar tema aktif (`src/lib/active-themes.ts`). Kalau tema diubah langsung di Supabase, halaman depan bisa terlambat sampai satu hari.
- Menghapus akun di Supabase (Authentication, Users) menghapus isi databasenya, tetapi tidak file foto dan lagunya. Hapus dulu semua undangannya lewat dashboard, baru akunnya.

## Tema baru: Floral Garden
Gerbang taman terbuka menuju paviliun. Terinspirasi dari contoh pemilik, tetapi semua ilustrasinya buatan sendiri (`scripts/ilustrasi-floral-garden/`).
- [x] **F1: Sampul dan animasi pembuka** di `/demo/floral-garden`. Belum masuk daftar tema, jadi pelanggan belum melihatnya.
- [x] **F1b: Pembuka berlapis.** Pandangan menembus gerbang dan dua lorong bunga sampai ke paviliun, lalu panel nama berbingkai emas mengembang (sekitar 13 detik). Tombol "Lewati" dihapus atas permintaan pemilik.
- [x] **Kredit di akhir semua tema:** logo, "made with love by Invits.net", dan "part of Irmawan Corp." (`src/components/invitation/credit.tsx`). Tema baru wajib memasangnya.
- [x] **F2: Bagian lainnya:** mempelai, kisah, hitung mundur, acara, galeri, RSVP, amplop, penutup, dan menu bawah (menu baru muncul setelah pembuka selesai). Gambar taman baru diunduh setelah sampul tampil, supaya nilai kecepatannya tetap 97–98. Kisi galeri dipakai bersama Minimalis Elegan (`src/components/invitation/gallery.css`).
- [x] **F3: Dibuka untuk pelanggan:** halaman tamu, pratinjau, pilihan tema, halaman admin, dan kartu di halaman depan. Pengguna perlu menjalankan `supabase/migrations/20261229000000_tema_floral_garden.sql`, lalu menekan **Tampilkan** di halaman admin. Sampai itu dilakukan, temanya tersembunyi dari pelanggan dan halaman depan. Desainnya mungkin berubah setelah ada masukan pengguna asli.

## Masuk dengan Google

Urutan: Google, lalu Facebook, lalu TikTok kalau memang dibutuhkan pengguna. Milestone 6 (pembayaran) sudah disetujui, tetapi menunggu pemilik siap.

- [x] **G1: Tombol dan proses masuk.** Dijalankan lewat `invits.net/auth/google`, bukan cara bawaan Supabase, supaya Google menampilkan `invits.net`. Email yang sama masuk ke akun yang sama, dan jatah uji coba tidak bertambah. Tombolnya tersembunyi sampai `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` diisi di Vercel.
  - Perbaikan: `/auth/google` memakai `connection()`, karena Next.js sempat menyimpan pengalihannya saat pemasangan dan membuat putaran tanpa henti. Uji rute semacam ini dengan `VERCEL_PROJECT_PRODUCTION_URL` terisi.
- [x] **G2: Kunci Google.** Pemilik membuat kunci di Google Cloud, lalu mengisinya di Supabase dan Vercel.
- [x] **G3: Uji di HP asli**, termasuk dengan email yang sudah pernah didaftarkan.
- Facebook dan TikTok **ditunda** atas permintaan pemilik.

## Alur "Buat Undangan" yang baru
- [x] **Isi formulir dulu, akun belakangan.** Semua tombol "Buat Undangan" membuka `/undangan/baru`, untuk yang sudah maupun belum masuk. Yang belum masuk diarahkan ke halaman daftar, lalu isiannya otomatis menjadi draf setelah masuk. Tidak ada SQL baru.
  - Isian disimpan di cookie 1 hari (`src/lib/pending-draft.ts`). Saat mendaftar dengan email, isiannya juga dititipkan ke data akun, karena link konfirmasi bisa dibuka di browser lain.
  - Setiap isian punya nomor. Nomor yang terakhir dipakai dicatat di data akun, supaya satu isian tidak menjadi dua draf.
  - Alamat yang sudah dipakai diberi akhiran `-2` dan seterusnya, lalu pengguna diberi tahu.
  - Cara masuk baru (misalnya Facebook) wajib memakai `openAfterSignIn()` untuk menentukan halaman tujuan.
  - `reservedSlugs` di `src/lib/slug.ts` harus sama dengan aturan `invitations_slug_reserved` di database.

## Tombol "Gunakan Tema" dan musik demo
- [x] **Tombol "Gunakan Tema"** di kartu tema, di bar atas demo, dan di akhir demo. Membuka `/undangan/baru?tema=...` dengan tema itu terpilih. Bar bersembunyi selama animasi pembuka (`src/app/demo/demo.css`, waktunya mengikuti menu bawah tiap tema).
  - Tidak tampil untuk tema yang disembunyikan admin, dan di demo yang dibuka dari menu Edit (`?dari=edit`).
  - Isian yang sudah diketik diingat selama berpindah halaman (`src/lib/form-memory.ts`).
  - Halaman demo tema baru cukup memakai `DemoPage`, dan temanya wajib menampilkan `beforeCredit` sebelum kredit.
- [x] **Musik demo dipilih admin** di Tema & musik. Pengguna perlu menjalankan `supabase/migrations/20261229010000_musik_demo.sql`. Kalau belum dipilih atau sedang disembunyikan, demo memakai "Melodi contoh".
  - Lagu komersial perlu izin pemegang hak sebelum dipakai. Pemilik sudah diingatkan soal "Cantik - Kahitna".

## Tema baru: Tradisional Sunda
Berjalan di jembatan kayu menuju rumah panggung. Ilustrasinya dari gambar yang disiapkan pemilik (`scripts/ilustrasi-tradisional-sunda/asli/`).
- [x] **S1: Sampul dan animasi pembuka** di `/demo/tradisional-sunda`. Pembuka selesai sebelum 7 detik, tanpa bismillah, dan kata pembukanya sama dengan tema lain. Belum masuk daftar tema, jadi pelanggan belum melihatnya. Bagian sesudah pembuka masih sederhana.
  - Perjalanannya video 4 detik tanpa suara dari adegan 3D, diunduh setelah sampul tampil. Kalau video belum siap dalam 0,9 detik atau ditolak HP (mode hemat daya), gambar diamnya yang mendekat.
  - Semua hiasan memakai satu ketukan (`--ketuk` di `theme.css`) dan `--giliran`, supaya geraknya seirama.
  - Kata pembuka sampai 170 huruf tampil di lantai jembatan. Yang lebih panjang tampil di bawahnya.
- [x] **S1b: Ilustrasi diganti dengan gambar pemilik.** Gambarnya dipasang pada ruang 3D sederhana (`perjalanan.py`), dan gambar terakhirnya sama persis dengan aslinya. Urutan dan lama animasinya tetap.
- [x] **S1c: Perbaikan dari uji di HP.** Bingkai ukir atas dan bawah menjadi satu gambar utuh, gapura di tengah jembatan dihapus, dan gorden rumah tidak lagi berlapis.
- [x] **S1d: Lebih rimbun dan hidup.** Tepi jembatan diisi semak dan dahan dari ranting milik pemilik (`tumbuhan.py`), ditambah kupu-kupu yang terbang dan hinggap di bunga. Tulisan pembuka dinaikkan.
- [x] **S2: Bagian lainnya:** mempelai, kisah, hitung mundur, acara, galeri, RSVP, amplop, dan penutup dihias ukiran, kamboja, ranting, lentera, awan, dan kupu-kupu. Hiasan hanya bergerak saat terlihat di layar. HP yang dimiringkan ikut dirapikan.
- [x] **S2b: Masukan pemilik:** foto sampul samar di balik "Kisah kami", hiasan dan isi masuk lagi saat digulir ke atas (dengan animasi keluar), dan tiga kupu-kupu yang mengikuti tamu dari sesudah pembuka sampai akhir.
- [x] **S3: Dibuka untuk pelanggan:** halaman tamu, pratinjau, pilihan tema, admin, dan kartu halaman depan menggantikan "Traditional Nusantara". Tampil setelah SQL `20261231000000_tema_tradisional_sunda.sql` dijalankan dan admin menekan Tampilkan.
- [x] **Revisi 31 Desember:** pagar jembatan di animasi pembuka menyatu (ruas dekat kamera disusun dari satu motif utuh, `susun_pagar` di `perjalanan.py`), dan tulisan di pembuka serta penutup diturunkan sedikit.

## Editor demo per tema
- [x] **E1: Edit Demo di halaman admin** (Tema & musik). Setiap tema punya nama, foto, acara, amplop, dan musik demo sendiri. Pemilik perlu menjalankan `supabase/migrations/20270101000000_demo_tema.sql`. Sebelum itu, semua demo tetap memakai contoh bawaan.
  - Isi demo disimpan sebagai undangan draf milik admin dan dicatat di tabel `theme_demos`, jadi editornya sama dengan editor undangan. Tidak tampil di dashboard dan daftar admin.
  - Foto, acara, dan musik yang dikosongkan memakai contoh bawaan (`completeDemo()` di `src/lib/theme-demo.ts`).
  - Setiap aksi yang mengubah isi undangan wajib memanggil `refreshInvitation()`, supaya halaman demonya ikut diperbarui.
- [x] **E2: Gambar halaman depan.** Kartu tema, dua HP di bagian atas, laptop, dan gambar link dibagikan memakai foto sampul demo tiap tema. Semuanya tangkapan layar (`public/landing/tema-*.webp`, `bagikan.jpg`), jadi perlu diperbarui lagi kalau nama, tanggal, atau foto sampul demo diganti.

## Mulai lagu dari menit dan detik tertentu
- [x] **"Mulai lagu dari" di Info dasar**, untuk musik bawaan dan lagu unggahan, di semua tema dan di editor demo. Tidak perlu SQL.
  - Disimpan sebagai detik di `content.musicStart` dan dibaca lewat `readMusicStart()`, terpisah dari isian Mempelai supaya tidak saling menimpa.
  - Lagu diulang dari titik itu, kembali ke 0:00 saat lagunya diganti, dan paling lambat 10 detik sebelum lagu habis.

## Alur editor undangan yang menuntun
- [x] **Ringkasan** di `/dashboard/invitations/[id]`, dan Info dasar pindah ke `/info-dasar`. Urutan langkah ada di satu tempat: `src/lib/edit-steps.ts`.
- [x] **Penunjuk "Langkah 2 dari 6"** di setiap halaman, dan tombol **Simpan & Lanjut**, **Lewati**, atau **Isi Nanti** selama undangan masih draf. Setelah terbit dan di editor demo, tombolnya **Simpan Perubahan** dan pengguna tetap di halaman itu.
- [x] **Pratinjau dan Terbitkan menjadi satu halaman** (`/terbitkan`). `/pratinjau` hanya dipakai editor demo.
  - Pindah langkah dilakukan di browser (`use-save-action.ts`), bukan `redirect()` di server, supaya isian tidak tampak kosong saat tombol kembali ditekan.

## Nomor WhatsApp dan Excel untuk daftar tamu
- [x] **X1: Nomor WhatsApp tamu.** Boleh kosong. Kalau diisi, tombol Kirim langsung membuka chat-nya, dan nomornya bisa diubah lewat **Ubah**. Perlu SQL `20270102000000_nomor_whatsapp_tamu.sql`.
  - Keputusan lama "nomor tamu tidak disimpan" diganti atas permintaan pemilik. Kebijakan Privasi ikut diperbarui.
  - Disimpan sebagai angka dengan kode negara (`6281234567890`), dirapikan oleh `src/lib/phone.ts`.
- [x] **X2: Unduh daftar tamu dan RSVP ke Excel.** Tombolnya di menu Tamu dan RSVP. Hanya pemilik undangan yang bisa mengunduh.
  - Filenya dibuat di `src/lib/xlsx.ts` dengan paket kecil `fflate`. Semua isian ditulis sebagai teks, jadi nama yang diawali `=` tidak dijalankan sebagai rumus.
  - Tiga kolom pertama daftar tamu (Nama, Grup, Nomor WhatsApp) sama dengan format unggah di X3.
- [x] **X3: Unggah daftar tamu dari Excel**, dengan format yang bisa diunduh di menu Tamu.
  - File dibaca di HP pelanggan (`src/lib/read-xlsx.ts`), jadi hanya nama, grup, dan nomornya yang dikirim ke server.
  - Aturan pemilahan baris ada di `checkGuestRows()` (`src/lib/guest-import.ts`), dipakai untuk ringkasan di layar dan dijalankan lagi di server.
  - Tamu dengan nama dan grup yang sama tidak digandakan, dan nomor yang sudah ada tidak ditimpa.
- [x] **Foto di Kisah cinta.** Setiap cerita berisi foto (tidak wajib), judul, waktu, dan cerita. Bingkainya mengikuti profil mempelai di setiap tema.
  - Alamat fotonya ada di `content.loveStory[].photo`, jadi tidak perlu SQL.
  - Foto baru diunggah saat formulir disimpan, 5 foto per tahap, karena database membatasi 30 file per undangan.
  - File lama dihapus oleh `updateContent()` saat fotonya diganti atau ceritanya dihapus.

## Tema baru: The Burgundy Heirloom

Gambar dasarnya (amplop, tutup, rumah, pilar, tirai, hiasan) dari pemilik proyek. Potongannya ada di `public/tema/the-burgundy-heirloom/`.

- [x] **O1: Sampul amplop dan animasi pembuka.** Demo di `/demo/the-burgundy-heirloom`.
  - Sampul (`envelope.tsx`): segel lepas, tutup terangkat, lalu kartu bergambar rumah keluar dan membesar menutup layar. Setelah itu pilar, tirai, lampu, mawar, dan tulisan masuk (`hall-scene.tsx`), lalu terus bergerak. Selesai sekitar 6 detik, urutan waktunya di `theme.css`.
  - Rumah di kartu dan di aula memakai `HouseView` yang sama letak dan ukurannya, jadi peralihannya tidak terlihat.
  - Langit, pohon, dan air mancur digerakkan WebGL (`live-view.ts`) memakai `peta-*`, `topeng-*`, dan `langit-*` di `public/tema/the-burgundy-heirloom`. Kalau HP tidak mendukung atau memilih "kurangi gerakan", gambar biasa yang tampil.
  - Setelah masuk, pilar berdiri diam. Awan dibuat langsung di `live-view.ts` (`passing`), jadi kecepatan dan ketebalannya mudah diubah.
  - Foto sampul pelanggan tampil di penutup, bukan di amplop.
- [x] **O2: Ruangan setelah pembuka.** Setiap bagian punya latar dan tata letak sendiri, tidak mengikuti tema lain:
  potret berbingkai ukir di dinding marmer, album kisah yang digeser di depan tirai, jam saku berisi hitung mundur
  di depan rumah malam hari, tiket acara dengan latar langit, dinding galeri dengan lampu kristal, surat RSVP di meja kayu,
  amplop hadiah yang kartunya naik, dan panggung bertirai untuk penutup. Gayanya di `rooms.css`.
  Animasinya berulang saat digulir ke dua arah (`replay-on-scroll.ts`, dipakai bersama Tradisional Sunda).
- [x] **O3: Dibuka untuk pelanggan:** halaman tamu, pratinjau, pilihan tema, admin, dan kartu halaman depan. Tampil setelah SQL
  `20270103000000_tema_the_burgundy_heirloom.sql` dijalankan dan admin menekan Tampilkan. Kelopak mawar juga berguguran terus sampai akhir halaman.
  Hiasan di bagian pembuka masuk sekali saja, tidak diulang saat digulir balik, dan ada tanda gulir berupa satu panah marun kecil tanpa tulisan.
  Mawar kecil di kedua sudut atas, sama besar di pembuka dan penutup.

## Jalan kembali ke undangan yang belum selesai
- [x] **Halaman depan mengenali pengguna yang sudah masuk:** tombolnya menjadi **Undangan Saya** dan **Lanjutkan Undangan Saya**. Halamannya tetap statis, status akun ditanyakan ke `/auth/status` setelah tampil.
- [x] **Pengunjung yang belum masuk** melihat "Sudah pernah membuat undangan? Masuk untuk melanjutkan" di halaman depan dan halaman Undangan baru.
- [x] **Kartu "Undangan ... belum selesai"** di atas formulir Undangan baru, langsung ke Ringkasan undangan itu.
- [x] **Sebutan "Dashboard" menjadi "Undangan Saya"** di tempat yang dilihat pelanggan. Tidak perlu SQL.

## Tema baru: The Golden Reel

Gambar dasarnya (pasangan di padang, proyektor, kamera, bunga, rol film, kertas sobek) dari pemilik proyek. Potongannya ada di `public/tema/the-golden-reel/`.

- [x] **C1: Sampul dan animasi pembuka.** Demo di `/demo/the-golden-reel`.
  - Sampul (`cover.tsx`): foto sampul di balik kertas sobek, dua foto kecil dari galeri, dan satu foto berisi bagian pembuka.
  - Saat dibuka, foto berisi bagian pembuka dicopot dari selotipnya lalu membesar sampai memenuhi layar. Foto itu adalah `CinemaScene` yang sama dengan `isPrint`, jadi sambungannya mulus.
  - Susunan dan warnanya mengikuti gambar contoh: meja gelap di atas, kertas terang yang sobek, kamera gelap di kiri, pasangan di padang, dan rol film di kanan bawah.
  - Nama tamu ada di bagian bawah foto, di dalam cahaya lembut. Nama yang panjang otomatis mengecil (`longClassName` di `GuestName`).
  - Foto sampul pelanggan mulai di bawah tulisan dan diberi warna cokelat lama. Warna gambar bawaan sudah dicokelatkan langsung di berkasnya.
  - Pembuka (`cinema-scene.tsx`): kertas tua dengan proyektor dan pita film berisi foto galeri. Setelah fotonya membesar, film diputar dan tulisannya muncul. Selesai sekitar 5 detik. Selama di bagian ini ada goresan, kotoran, butiran, dan kedipan halus seperti film lama (`OldFilm`). Cahaya tipis memancar dari lensa proyektor melewati pita foto. Proyektor, rol, dan pita kedua mengisi bagian bawahnya.
  - Hiasan sampul yang keluar dari tepi dipotong di `OpeningGate`, jadi sampul semua tema tidak bisa digeser ke samping, juga saat nama tamunya panjang.
  - Pita film bergelombang digambar di kanvas (`film-ribbon.tsx`) dan berhenti bekerja saat tidak terlihat.
  - Kalau galeri kurang dari tiga foto, sisanya diisi adegan bawaan tema (`photos.ts`). Foto contoh per tema ada di `themeSamples`.
- [x] **C2: Bagian setelah pembuka.** Poster film berlampu (mempelai), adegan di gulungan film (kisah), angka pembuka film (hitung mundur), papan klaket (acara), foto dijemur di kamar gelap (galeri), mesin ketik (RSVP), kartu pos (amplop), dan layar bioskop (penutup).
  - Gayanya ada di `rooms.css`. Animasinya berlaku dua arah lewat `ScrollWatcher`, yang sekarang dipakai bersama dengan The Burgundy Heirloom.
  - Semua foto diberi nuansa cokelat, dan foto galeri berwarna asli saat diperbesar.
  - Selama tertutup sampul, bagian ini belum digambar (`content-visibility`), supaya sampulnya cepat tampil.
  - Menu bawahnya potongan pita film dengan ikon sendiri (`icons` di `SectionNav`), dan judul posternya "Kedua mempelai".
  - Foto mempelai dan kisah untuk demo diambil dari gambar pasangan di padang (`public/demo/film`).
- [x] **C3: Buka untuk pelanggan.** Halaman tamu, pratinjau, pilihan tema, dan kartu di halaman depan sudah terpasang. Temanya tetap tersembunyi sampai
  `20270104000000_tema_the_golden_reel.sql` dijalankan dan admin menekan Tampilkan.
  - Latar "Menuju hari bahagia" memakai foto sampul pelanggan, dan foto galeri mengikuti bentuk aslinya (tidak dipotong).
  - Menu bawah di semua tema memaskan posisinya sekali lagi setelah bergulir, karena foto yang baru termuat bisa menggeser tujuannya.
  - Animasi bagian pembuka dijeda selama tertutup sampul, supaya HP tidak bekerja untuk yang belum terlihat.

## Milestone 6: Pembayaran otomatis (Midtrans)

Keputusan: mulai dari QRIS, masa aktif menambah sisa waktu (termasuk uji coba), undangan yang dinonaktifkan admin tidak bisa dihidupkan dengan membayar, pengembalian uang manual, dan paketnya tetap satu (Essential). Vercel Pro baru diperlukan di 6E.

- [x] **6A: Database.** SQL: `20270105000000_pembayaran.sql`.
  - Tabel `payments` hanya bisa dibaca pemilik dan admin. Perubahannya lewat `payment_start`, `payment_attach`, dan `payment_settle`, yang hanya bisa dipanggil server dengan kunci rahasia Supabase.
  - Satu undangan hanya punya satu tagihan yang menunggu, dan satu pembayaran hanya menambah masa aktif satu kali (diuji dengan 12 permintaan bersamaan).
  - Mode uji hanya untuk akun admin, supaya pelanggan tidak bisa aktif dengan uang tiruan.
  - Lunas tetapi `applied_at` kosong berarti undangannya dinonaktifkan atau dihapus, dan perlu diselesaikan admin.
- [x] **6B: Tombol bayar** di menu Terbitkan, memakai mode uji Midtrans. Sudah dicoba pemilik proyek di Midtrans Sandbox dan berhasil. Simulator QRIS yang berfungsi adalah versi 2 (`simulator.sandbox.midtrans.com/v2/qris/index`).
  - Izin kunci Midtrans cukup Snap Checkout: Write dan Core API: Read.
  - Variabel di Vercel: `MIDTRANS_SERVER_KEY` dan `SUPABASE_SECRET_KEY`. Tombolnya baru tampil setelah keduanya diisi. `MIDTRANS_MODE=production` hanya untuk 6E.
  - Kabar dari Midtrans masuk ke `/api/midtrans`. Isinya tidak dipercaya: server selalu menanyakan statusnya ke Midtrans (`src/lib/payments.ts`), jadi tidak memakai kunci tanda tangan notifikasi.
  - Halaman Terbitkan juga mengecek sendiri selama terbuka, kalau-kalau kabarnya terlambat.
  - Hanya QRIS, berlaku 60 menit. Nama dan email pelanggan tidak dikirim ke Midtrans.
  - QR mode uji tidak boleh dibayar dengan aplikasi asli, karena uangnya bisa benar-benar terkirim.
- [x] **6C: Riwayat.** Tanpa SQL baru.
  - Pelanggan: "Riwayat pembayaran" di halaman Link & masa aktif, hanya uang yang benar-benar diterima, lengkap dengan nomor tagihan.
  - Admin: tab **Pembayaran** dengan pemasukan bulan ini (tanpa uang uji), saringan status, dan tombol **Cek ke Midtrans**.
  - "Perlu Anda selesaikan" berisi yang lunas tetapi undangannya dinonaktifkan atau dihapus. Hilang sendiri setelah admin mengaktifkan undangannya atau uangnya dikembalikan.
  - Riwayat masa aktif di halaman admin menulis "oleh pembayaran otomatis".
- [x] **6D: Pemeriksaan.** Tanpa SQL baru.
  - Lolos: dua tab menekan bersamaan, tombol admin diputar ulang oleh pelanggan, kabar palsu, jumlah atau mata uang yang berbeda, bayar dobel, tagihan telat, dan undangan yang dinonaktifkan atau dihapus saat menunggu.
  - Syarat & Ketentuan punya bagian "Pengembalian uang": dikembalikan kalau bayar dobel atau gagal aktif karena kesalahan kami, tidak dikembalikan kalau sudah aktif dan dipakai.
  - Kebijakan Privasi menyebut Midtrans dan catatan pembayaran yang tetap disimpan.
- [ ] **6E: Uang asli.** Menunggu akun Midtrans disetujui dan Vercel Pro. Ganti `MIDTRANS_SERVER_KEY` dengan kunci Production, tambahkan `MIDTRANS_MODE=production`, lalu coba satu pembayaran sungguhan.

## Tema baru: Ethereal Bloom

Gambar dasarnya (tekstur sayap, kupu-kupu, taman, gapura, bunga, tirai) dari pemilik proyek. Warnanya disamakan dengan rancangannya, dan potongannya ada di `public/tema/ethereal-bloom/`.

- [x] **B1: Sampul dan animasi pembuka.** Demo di `/demo/ethereal-bloom`. Lama pembuka sekitar 9 detik, disetujui pemilik proyek.
  - Hiasan sampul menyingkir, kamera mundur dari sayap sampai kupu-kupunya utuh, kupu-kupu terbang di atas air mancur, lalu gapura, tirai, bunga, dan tulisan masuk.
  - Taman, tirai, dan kupu-kupu digambar di satu kanvas WebGL (`scene-engine.ts`) lewat worker. Urutan waktunya harus sama dengan `theme.css`.
  - `jaring.json` memetakan tiap titik tekstur sampul ke letaknya di sayap, supaya peralihannya menyatu.
  - Kalau kanvasnya tidak didukung, dipakai gambar diam dengan gerakan CSS. Pada "kurangi gerakan", langsung tampil keadaan akhir.
  - `taman-lebar.webp` untuk laptop adalah gambar tegak yang sisi kiri dan kanannya dilanjutkan.
  - Nama kelas CSS semua tema dimuat bersama, jadi harus unik. Tema ini memakai awalan `mekar-`, `kuncup-`, dan `kebun-`.
  - Revisi: nama pasangan paling menonjol dengan huruf Ephesis, garis tepi dan pendar krem; tulisan lain di sampul diperkecil; merah anggurnya sama dengan tombol (`#7D1A3E`). Nama tamu dan tombol ada di bagian bawah sampul, dan nama di pembuka tepat di atas air mancur, supaya tampilannya lapang. Bunga depan dan tirai bergoyang lebih jelas, dan awan terus bergeser. Pohon dan pot di taman sengaja diam, karena goyangannya tidak tampak alami.
  - Bunga sampul masuk dari sudutnya masing-masing setelah gambarnya selesai dimuat (`cover-backdrop.tsx`), jadi tetap terlihat di internet lambat.
- [x] **B2: Bagian setelah pembuka.** Langit berubah menyambung dari senja ke malam (warnanya di `index.tsx`, gayanya di `sections.css`).
  - Mempelai di gapura bunga, kisah bertangkai emas dengan kupu-kupu yang berpindah, hitung mundur di foto sampul, acara yang dibuka sayap, galeri utuh tanpa dipotong, surat RSVP yang dibawa kupu-kupu, amplop, dan taman malam.
  - Menu bawah bertepi kelopak dengan ikon sendiri, dan tombol musik berbentuk bunga yang berputar selama lagu berbunyi (`musicIcon` di `OpeningGate`).
- [ ] **B3: Dibuka untuk pelanggan.** Perlu satu SQL pendek. Kategori di halaman depan: Floral.

## Susunan menu undangan
- [x] **Link & Masa Aktif tampil di Ringkasan** lengkap dengan sisa waktunya, dan ada tombol **Masa Aktif** di kartu undangan. Sebelumnya di HP hanya ada di menu "Semua menu".
- [x] **Hapus undangan** dipindah dari Info dasar ke bagian bawah halaman Link & masa aktif (Periksa & terbitkan untuk draf).
- [x] **Susunan baru:** Info dasar (ditambah kata pembuka dan penutup), Mempelai, Acara, Foto & Galeri, Amplop & Kado, Preview, lalu Terbitkan yang berganti nama menjadi Status Undangan setelah terbit. Di bawahnya Tamu & Bagikan dan RSVP.
  - Preview kembali menjadi halaman sendiri (`/pratinjau`), terpisah dari `/terbitkan`.
  - Link undangan dan tombol **Salin Link** pindah ke Tamu & Bagikan.
  - Kartu undangan: **Bagikan** menggantikan Masa Aktif dan Tamu, dan **Preview** menggantikan Periksa & Terbitkan.
  - Kata pembuka dan penutup disimpan `updateBasics`. `updateContent` (Mempelai) tidak menyentuhnya.
