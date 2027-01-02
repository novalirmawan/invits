import { contactEmail, operatorCity, operatorName } from "./contact";

// Draf. Sebaiknya diperiksa orang yang paham hukum sebelum Invits dibuka untuk
// umum. Kalau isinya berubah, ganti juga tanggalnya.

export type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
};
export type LegalDocument = {
  title: string;
  intro: string;
  updatedAt: string;
  sections: LegalSection[];
};

export const privacyPolicy: LegalDocument = {
  title: "Kebijakan Privasi",
  intro: `Halaman ini menjelaskan data apa yang disimpan ${operatorName} ("Invits", "kami"), untuk apa, dan apa saja hak Anda.`,
  updatedAt: "2 Januari 2027",
  sections: [
    {
      id: "data",
      title: "Data yang kami simpan",
      items: [
        "Akun: nama, email, dan password. Password disimpan dalam bentuk teracak, sehingga kami tidak bisa membacanya. Kalau Anda masuk dengan Google, kami menerima nama, email, alamat foto profil, dan kode akun Google Anda, bukan password Google Anda.",
        "Isian undangan baru sebelum Anda masuk: nama undangan, alamat link, tema, dan musik. Isian ini disimpan di browser Anda paling lama 1 hari. Kalau Anda mendaftar dengan email, isiannya ikut disimpan bersama akun sampai menjadi draf.",
        "Isi undangan: nama mempelai dan orang tua, kisah, jadwal dan lokasi acara, foto, lagu unggahan, serta nomor rekening, e-wallet, atau alamat kado yang Anda isi.",
        "Daftar tamu: nama, grup, nomor WhatsApp kalau Anda mengisinya, dan tanda sudah dikirimi. Nomor itu hanya dipakai untuk membuka chat WhatsApp saat Anda menekan Kirim. Kami tidak menghubungi tamu Anda.",
        "RSVP: nama, kehadiran, jumlah orang, dan ucapan yang dikirim tamu.",
        "Catatan layanan: tanggal mendaftar, pemakaian uji coba, masa aktif undangan, dan waktu Anda menyatakan berhak memakai sebuah lagu.",
        "Pembayaran: nama undangan, jumlah, cara bayar, waktu, status, dan nomor tagihan. Kami tidak menerima PIN, password, atau data kartu Anda.",
        "Catatan teknis: penyedia server kami bisa mencatat alamat internet (IP) dan jenis perangkat. Untuk mencegah spam RSVP, kami juga menyimpan sementara kode acak yang dibuat dari alamat IP pengirim.",
      ],
    },
    {
      id: "tujuan",
      title: "Untuk apa data dipakai",
      paragraphs: [
        "Data dipakai untuk membuat dan menampilkan undangan, mengumpulkan jawaban tamu, mengurus akun, pembayaran, dan masa aktif, menjawab pertanyaan Anda, serta menjaga layanan dari penyalahgunaan. Kami memprosesnya berdasarkan persetujuan Anda dan untuk menjalankan layanan yang Anda minta.",
        "Kami tidak menjual data Anda, dan tidak memakainya untuk iklan.",
      ],
    },
    {
      id: "terlihat",
      title: "Siapa yang bisa melihat",
      items: [
        "Undangan yang sudah terbit bisa dibuka siapa pun yang punya alamatnya, termasuk nomor rekening dan alamat kado di dalamnya.",
        "Ucapan tamu tampil di undangan bersama nama pengirimnya. Pemilik undangan bisa menyembunyikan atau menghapusnya.",
        "Foto dan lagu disimpan dengan alamat acak yang sulit ditebak. Namun, siapa pun yang punya alamat file itu bisa membukanya, juga sebelum undangan terbit.",
        "Daftar tamu dan rekap RSVP hanya tampil untuk pemilik undangan. Halaman admin kami tidak menampilkannya. Kami hanya membukanya kalau diperlukan untuk memperbaiki gangguan, atas permintaan Anda, atau karena diwajibkan hukum.",
      ],
    },
    {
      id: "pihak-lain",
      title: "Layanan pihak lain",
      paragraphs: ["Kami memakai layanan berikut untuk menjalankan Invits:"],
      items: [
        "Supabase, untuk akun, database, dan penyimpanan file.",
        "Vercel, untuk menjalankan situs.",
        "Resend, untuk mengirim email akun, seperti konfirmasi dan lupa password. Alamat email Anda dikirim ke layanan itu.",
        "Google, hanya kalau Anda memilih masuk dengan Google. Google mengetahui bahwa Anda masuk ke Invits.",
        "Midtrans, hanya kalau Anda membayar lewat tombol Bayar. Kami mengirim nomor tagihan, jumlah, dan lama masa aktif, tanpa nama dan email Anda. Data yang muncul saat Anda membayar diproses Midtrans dan aplikasi pembayaran Anda menurut kebijakan privasi masing-masing.",
        "OpenStreetMap, untuk memilih lokasi di peta. Kata yang Anda cari dan alamat IP Anda dikirim ke layanan itu.",
        "WhatsApp, Google Maps, dan Google Calendar, hanya kalau Anda atau tamu menekan tombolnya. Setelah itu berlaku kebijakan privasi masing-masing.",
      ],
    },
    {
      id: "lokasi",
      title: "Tempat penyimpanan",
      paragraphs: [
        "Server yang kami pakai berada di luar Indonesia, terutama di Singapura. Dengan memakai Invits, Anda memahami bahwa data diproses di sana.",
      ],
    },
    {
      id: "perangkat",
      title: "Data di perangkat Anda",
      paragraphs: [
        "Kami memakai cookie hanya supaya Anda tetap masuk ke akun. Di HP tamu, jawaban RSVP disimpan di browser supaya bisa diubah lagi. Kami tidak memakai cookie iklan atau pelacak.",
      ],
    },
    {
      id: "lama",
      title: "Berapa lama data disimpan",
      paragraphs: [
        "Data disimpan selama akun Anda ada, juga setelah masa aktif undangan habis, supaya undangan bisa diaktifkan lagi.",
        "Anda bisa menghapus undangan beserta foto, lagu, daftar tamu, dan RSVP-nya kapan saja dari halaman Status Undangan, atau Terbitkan kalau belum terbit. Untuk menghapus akun, kirim email dari alamat yang terdaftar. Salinan cadangan milik penyedia server bisa tersisa untuk sementara.",
        "Catatan pembayaran tetap kami simpan walaupun undangan atau akunnya dihapus, untuk pembukuan dan penyelesaian keluhan. Isinya tidak lagi terhubung ke akun yang sudah dihapus.",
      ],
    },
    {
      id: "hak",
      title: "Hak Anda",
      paragraphs: [
        "Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak meminta penjelasan, salinan, perbaikan, atau penghapusan data Anda, serta menarik persetujuan. Kalau persetujuan ditarik, sebagian layanan mungkin tidak bisa dipakai lagi.",
        `Kirim permintaan ke ${contactEmail}. Kami mungkin perlu memastikan bahwa permintaan itu benar dari Anda.`,
      ],
    },
    {
      id: "tamu",
      title: "Untuk tamu undangan",
      paragraphs: [
        "Nama dan nomor WhatsApp Anda di daftar tamu diisi oleh pemilik undangan. Untuk mengubah atau menghapus nama, nomor, maupun ucapan, hubungi pemilik undangan lebih dulu. Kalau tidak berhasil, hubungi kami.",
        "Pemilik undangan bertanggung jawab memastikan ia boleh memasukkan data dan foto orang lain.",
      ],
    },
    {
      id: "keamanan",
      title: "Keamanan",
      paragraphs: [
        "Sambungan ke Invits dienkripsi, dan database membatasi setiap akun ke datanya sendiri. Tidak ada sistem yang sepenuhnya aman. Kalau terjadi kebocoran data pribadi, kami memberi tahu Anda sesuai ketentuan hukum.",
      ],
    },
    {
      id: "anak",
      title: "Usia pengguna",
      paragraphs: [
        "Akun Invits ditujukan untuk orang berusia 18 tahun ke atas, atau yang sudah mendapat izin orang tua atau wali.",
      ],
    },
    {
      id: "perubahan",
      title: "Perubahan kebijakan",
      paragraphs: [
        "Kalau kebijakan ini berubah, versi baru dan tanggalnya kami tulis di halaman ini. Perubahan penting kami beri tahukan lewat email atau halaman Undangan Saya.",
      ],
    },
  ],
};

export const termsOfService: LegalDocument = {
  title: "Syarat & Ketentuan",
  intro: `Syarat ini berlaku saat Anda memakai layanan undangan digital ${operatorName} ("Invits", "kami"). Dengan membuat akun, Anda menyetujuinya.`,
  updatedAt: "2 Januari 2027",
  sections: [
    {
      id: "akun",
      title: "Akun",
      items: [
        "Anda berusia minimal 18 tahun, atau sudah mendapat izin orang tua atau wali.",
        "Isi nama dan email dengan benar, dan jaga kerahasiaan password Anda.",
        "Kegiatan di akun Anda menjadi tanggung jawab Anda. Segera hubungi kami kalau akun dipakai orang lain.",
      ],
    },
    {
      id: "uji-coba",
      title: "Uji coba gratis",
      items: [
        "Setiap akun mendapat satu kali uji coba selama 3 hari untuk satu undangan, dihitung sejak undangan diterbitkan.",
        "Setelah habis, tamu tidak bisa membuka undangan sampai diaktifkan. Isinya tetap tersimpan.",
        "Menghapus undangan tidak mengembalikan jatah uji coba. Membuat banyak akun untuk mengulang uji coba tidak diperbolehkan.",
      ],
    },
    {
      id: "pembayaran",
      title: "Aktivasi dan pembayaran",
      items: [
        "Harga dan lama masa aktif tertulis di halaman depan dan di menu Terbitkan atau Status Undangan, dan berlaku untuk satu undangan.",
        "Pembayaran dilakukan dengan QRIS lewat Midtrans, kalau tombol Bayar tersedia di menu Terbitkan atau Status Undangan, atau lewat WhatsApp admin.",
        "Pembayaran QRIS mengaktifkan undangan secara otomatis setelah Midtrans memastikan uangnya diterima. Setiap tagihan punya batas waktu yang tertulis di halamannya.",
        "Masa aktif yang dibeli ditambahkan ke sisa waktu yang masih ada, termasuk sisa uji coba.",
        "Masa aktif tetap berjalan walaupun undangan dinonaktifkan sementara. Kalau undangan Anda hapus, sisa masa aktifnya hangus.",
      ],
    },
    {
      id: "pengembalian",
      title: "Pengembalian uang",
      items: [
        "Uang dikembalikan kalau Anda membayar dua kali untuk hal yang sama, atau undangan gagal aktif karena kesalahan kami.",
        "Uang tidak dikembalikan kalau undangan sudah aktif dan dipakai, misalnya karena acara berubah atau Anda berganti pikiran. Ketentuan ini tidak mengurangi hak Anda sebagai konsumen menurut hukum.",
        "Kirim permintaan lewat kontak di bawah, dengan nomor tagihan dari Riwayat pembayaran atau bukti bayar Anda. Masa aktif dari pembayaran yang dikembalikan ikut dibatalkan.",
      ],
    },
    {
      id: "isi",
      title: "Isi undangan",
      paragraphs: [
        "Isi undangan tetap milik Anda. Anda mengizinkan kami menyimpan, menyesuaikan ukuran, dan menampilkannya hanya untuk menjalankan layanan.",
        "Anda bertanggung jawab atas semua yang Anda masukkan, dan memastikan bahwa:",
      ],
      items: [
        "Anda berhak memakai foto, lagu, dan tulisan yang diunggah, termasuk hak ciptanya.",
        "Orang yang nama, foto, atau datanya dicantumkan tidak keberatan.",
        "Nomor rekening, e-wallet, dan alamat kado sudah benar. Kami tidak menerima atau menyalurkan hadiah dari tamu.",
      ],
    },
    {
      id: "larangan",
      title: "Yang tidak diperbolehkan",
      items: [
        "Penipuan, berpura-pura menjadi orang lain, atau undangan palsu untuk mengumpulkan uang.",
        "Isi yang melanggar hukum, mengandung pornografi, kebencian, atau ancaman.",
        "Mengirim spam, membuka data orang lain, atau mengganggu dan membebani sistem.",
      ],
    },
    {
      id: "penonaktifan",
      title: "Penonaktifan",
      paragraphs: [
        "Kami bisa menonaktifkan undangan atau akun yang melanggar syarat ini. Kalau memungkinkan, kami memberi tahu Anda lebih dulu supaya bisa memperbaikinya. Pemegang hak cipta atau orang yang dirugikan bisa melapor lewat kontak di bawah.",
      ],
    },
    {
      id: "layanan",
      title: "Ketersediaan layanan",
      paragraphs: [
        "Kami berusaha menjaga Invits selalu bisa dibuka, tetapi gangguan atau perawatan bisa terjadi, juga pada layanan pihak lain yang kami pakai. Simpan sendiri salinan foto dan daftar tamu yang penting.",
        "Sejauh diizinkan hukum, tanggung jawab kami atas kerugian terbatas pada jumlah yang Anda bayarkan untuk undangan terkait. Batas ini tidak mengurangi hak Anda sebagai konsumen, dan tidak berlaku untuk kesengajaan atau kelalaian berat dari kami.",
      ],
    },
    {
      id: "perubahan",
      title: "Perubahan syarat",
      paragraphs: [
        "Kalau syarat ini berubah, versi baru dan tanggalnya kami tulis di halaman ini. Perubahan penting kami beri tahukan lewat email atau halaman Undangan Saya sebelum berlaku. Perubahan tidak mengurangi masa aktif yang sudah Anda bayar.",
      ],
    },
    {
      id: "sengketa",
      title: "Hukum dan penyelesaian sengketa",
      paragraphs: [
        `Syarat ini mengikuti hukum Republik Indonesia. Perselisihan diselesaikan lebih dulu dengan musyawarah. Kalau tidak tercapai, penyelesaiannya melalui pengadilan di ${operatorCity}, tanpa mengurangi hak konsumen untuk memilih jalur lain yang disediakan hukum.`,
      ],
    },
  ],
};
