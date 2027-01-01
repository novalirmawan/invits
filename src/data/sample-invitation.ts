import type { GalleryItem, Invitation, Wish } from "@/types/invitation";

/** Foto contoh untuk tema yang punya gambar sendiri. */
export const themeSamples: Record<
  string,
  | {
      coverPhotoUrl: string;
      gallery: GalleryItem[];
      bridePhotoUrl: string;
      groomPhotoUrl: string;
      /** Urutannya sama dengan kisah contoh */
      storyPhotoUrls: string[];
    }
  | undefined
> = {
  "the-golden-reel": {
    coverPhotoUrl: "/tema/the-golden-reel/padang-lebar.webp",
    bridePhotoUrl: "/demo/film/wanita.webp",
    groomPhotoUrl: "/demo/film/pria.webp",
    storyPhotoUrls: [1, 2, 3].map((n) => `/demo/film/kisah-${n}.webp`),
    gallery: [
      { id: "senja", url: "/demo/film/senja.webp", caption: "Senja di padang" },
      { id: "tangan", url: "/demo/film/tangan.webp", caption: "Bergandengan" },
      { id: "berdua", url: "/demo/film/berdua.webp", caption: "Berdua" },
      { id: "padang", url: "/demo/film/padang.webp", caption: "Padang rumput" },
      { id: "buket", url: "/demo/film/buket.webp", caption: "Buket bunga" },
      // Satu foto berwarna, supaya terlihat bedanya saat diperbesar.
      { id: "cincin", url: "/landing/cincin.jpg", caption: "Cincin" },
    ],
  },
};

// Data karangan untuk halaman demo. Bukan data pelanggan atau tamu asli.
export const sampleInvitation: Invitation = {
  eventType: "wedding",
  coverPhotoUrl: "/landing/pasangan.jpg",
  bride: {
    fullName: "Anindya Larasati",
    nickname: "Anindya",
    parentsLabel: "Putri pertama dari",
    parents: "Bapak Hendra Wibowo & Ibu Ratna Dewi",
    photoUrl: "/demo/mempelai-wanita.svg",
    instagram: "contoh.anindya.invits",
  },
  groom: {
    fullName: "Raka Pradipta",
    nickname: "Raka",
    parentsLabel: "Putra kedua dari",
    parents: "Bapak Surya Pradipta & Ibu Maya Lestari",
    photoUrl: "/demo/mempelai-pria.svg",
    instagram: "contoh.raka.invits",
  },
  openingText:
    "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dan memberi doa restu di hari pernikahan kami.",
  closingText:
    "Kehadiran dan doa restu Anda adalah hadiah yang sangat berarti bagi kami dan keluarga.",
  mainEventId: "akad",
  events: [
    {
      id: "akad",
      name: "Akad Nikah",
      startsAt: "2027-09-11T09:00:00+07:00",
      endsAt: "2027-09-11T10:30:00+07:00",
      timeZone: "Asia/Jakarta",
      venue: "Kebun Raya Bogor",
      address: "Jl. Ir. H. Juanda No. 13, Bogor, Jawa Barat",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Kebun+Raya+Bogor",
    },
    {
      id: "resepsi",
      name: "Resepsi",
      startsAt: "2027-09-11T11:00:00+07:00",
      timeZone: "Asia/Jakarta",
      venue: "Kebun Raya Bogor",
      address: "Jl. Ir. H. Juanda No. 13, Bogor, Jawa Barat",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Kebun+Raya+Bogor",
    },
  ],
  loveStory: [
    {
      id: "bertemu",
      title: "Pertama bertemu",
      date: "Maret 2023",
      text: "Kami bertemu di sebuah kelas merangkai bunga. Raka salah masuk ruangan, lalu memutuskan untuk tetap tinggal.",
    },
    {
      id: "lamaran",
      title: "Lamaran",
      date: "Desember 2026",
      text: "Di halaman rumah, ditemani keluarga dan hujan yang baru reda, Raka meminta Anindya menjadi teman hidupnya.",
    },
    {
      id: "menikah",
      title: "Menikah",
      date: "September 2027",
      text: "Kini kami siap memulai perjalanan baru, dan ingin Anda menjadi bagian dari hari itu.",
    },
  ],
  gallery: [
    // Foto pertama juga dipakai di pembuka tema Modern Mewah.
    {
      id: "pasangan",
      url: "/landing/pasangan.jpg",
      caption: "Anindya dan Raka",
    },
    {
      id: "gapura",
      url: "/demo/galeri-gapura.svg",
      caption: "Gapura bunga di taman",
    },
    {
      id: "cincin",
      url: "/demo/galeri-cincin.svg",
      caption: "Sepasang cincin",
    },
    { id: "buket", url: "/demo/galeri-buket.svg", caption: "Buket bunga" },
    { id: "surat", url: "/demo/galeri-surat.svg", caption: "Surat undangan" },
    {
      id: "lilin",
      url: "/demo/galeri-lilin.svg",
      caption: "Lilin di malam hari",
    },
    {
      id: "bukit",
      url: "/demo/galeri-bukit.svg",
      caption: "Pagi di perbukitan",
    },
  ],
  music: { title: "Melodi contoh", url: "/musik/melodi-contoh.mp3" },
  // Nama bank dan nomor sengaja karangan, supaya tidak ada yang salah transfer.
  gifts: [
    {
      id: "bank",
      type: "bank",
      provider: "Bank Contoh",
      holder: "Anindya Larasati",
      number: "1234567890",
    },
    {
      id: "ewallet",
      type: "ewallet",
      provider: "Dompet Contoh",
      holder: "Raka Pradipta",
      number: "080000000000",
    },
    {
      id: "alamat",
      type: "address",
      holder: "Anindya Larasati",
      address: "Jl. Contoh No. 12, Kota Contoh 00000",
    },
  ],
};

/** Ucapan contoh yang menyebut nama pasangan di demo. */
export function getSampleWishes({
  bride,
  groom,
}: Pick<Invitation, "bride" | "groom">): Wish[] {
  return [
    {
      id: "contoh-1",
      name: "Dimas Contoh",
      attendance: "hadir",
      message: `Selamat untuk ${bride.nickname} dan ${groom.nickname}! Semoga rumah tangganya selalu hangat dan penuh tawa.`,
    },
    {
      id: "contoh-2",
      name: "Keluarga Contoh",
      attendance: "tidak-hadir",
      message:
        "Mohon maaf belum bisa hadir. Doa terbaik dari kami sekeluarga untuk kalian berdua.",
    },
    {
      id: "contoh-3",
      name: "Tari Contoh",
      attendance: "hadir",
      message: "Akhirnya! Sampai jumpa di hari bahagia kalian.",
    },
  ];
}
