// Bentuk data undangan. SEMUA tema memakai struktur yang sama ini,
// jadi mengganti tema tidak pernah mengubah data pelanggan.

export type Person = {
  fullName: string;
  nickname: string;
  /** Contoh: "Putri pertama dari" */
  parentsLabel: string;
  parents: string;
  /** Kosong berarti profil tampil tanpa foto */
  photoUrl?: string;
  /** Nama akun tanpa "@" */
  instagram?: string;
};

/** Zona waktu Indonesia: WIB, WITA, WIT */
export type TimeZone = "Asia/Jakarta" | "Asia/Makassar" | "Asia/Jayapura";

export type InvitationEvent = {
  id: string;
  name: string;
  /** Waktu ISO lengkap dengan selisih zona, contoh "2027-09-11T09:00:00+07:00" */
  startsAt: string;
  /** Kosong berarti "sampai selesai" */
  endsAt?: string;
  timeZone: TimeZone;
  venue: string;
  address: string;
  mapsUrl: string;
};

export type StoryItem = {
  id: string;
  title: string;
  /** Teks bebas, contoh "Maret 2023" */
  date?: string;
  text: string;
  photoUrl?: string;
};

export type GalleryItem = {
  id: string;
  url: string;
  caption: string;
};

export type GiftAccount =
  | {
      id: string;
      type: "bank" | "ewallet";
      /** Nama bank atau e-wallet */
      provider: string;
      holder: string;
      number: string;
    }
  | {
      id: string;
      type: "address";
      holder: string;
      address: string;
    };

export type Music = {
  title: string;
  url: string;
  /** Detik tempat lagu mulai diputar dan diulang. Kosong berarti dari awal */
  startAt?: number;
};

export type Invitation = {
  eventType: "wedding";
  bride: Person;
  groom: Person;
  /** Kosong berarti sampul tanpa foto */
  coverPhotoUrl?: string;
  openingText: string;
  closingText: string;
  /** Acara yang dipakai untuk hitung mundur dan tanggal di sampul */
  mainEventId: string;
  events: InvitationEvent[];
  /** Kosong berarti bagian kisah cinta tidak ditampilkan */
  loveStory: StoryItem[];
  /** Sudah berurutan. Kosong berarti galeri tidak ditampilkan */
  gallery: GalleryItem[];
  /** Tidak diisi berarti undangan tanpa musik */
  music?: Music;
  /** Kosong berarti amplop digital tidak ditampilkan */
  gifts: GiftAccount[];
};

export type Attendance = "hadir" | "tidak-hadir" | "ragu";

/** Ucapan tamu yang boleh dilihat umum. Terpisah dari data undangan. */
export type Wish = {
  id: string;
  name: string;
  attendance: Attendance;
  message: string;
};

export type WishPage = {
  wishes: Wish[];
  /** Ucapan terakhir di halaman ini, atau `null` kalau tidak ada lagi. */
  next: { createdAt: string; id: string } | null;
};
