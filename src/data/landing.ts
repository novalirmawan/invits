import { priceText } from "./price";

// Isi halaman depan. Teks, kategori, dan tema yang tampil diubah di sini.

/** Bagian yang tampil di menu atas. */
export const sections = [
  { id: "beranda", label: "Beranda" },
  { id: "tema", label: "Pilihan Tema" },
  { id: "fitur", label: "Fitur" },
  { id: "harga", label: "Harga" },
  { id: "testimoni", label: "Testimoni" },
  { id: "faq", label: "FAQ" },
];

export const categories = [
  "Minimalist",
  "Elegant",
  "Floral",
  "Modern",
  "Traditional",
  "Islamic",
] as const;
export type Category = (typeof categories)[number];

export type ShowcaseTheme = {
  name: string;
  /** Yang pertama ditulis di kartunya. */
  categories: Category[];
} & (
  | { status: "ready"; slug: string }
  | {
      status: "soon";
      cover: "green";
      couple: [string, string];
    }
);

export const showcaseThemes: ShowcaseTheme[] = [
  {
    name: "Minimalis Elegan",
    categories: ["Minimalist", "Elegant"],
    status: "ready",
    slug: "minimalis-elegan",
  },
  {
    name: "Modern Mewah",
    categories: ["Modern", "Elegant"],
    status: "ready",
    slug: "modern-mewah",
  },
  {
    name: "Floral Garden",
    categories: ["Floral", "Elegant"],
    status: "ready",
    slug: "floral-garden",
  },
  {
    name: "Tradisional Sunda",
    categories: ["Traditional", "Elegant"],
    status: "ready",
    slug: "tradisional-sunda",
  },
  {
    name: "The Burgundy Heirloom",
    categories: ["Elegant", "Floral"],
    status: "ready",
    slug: "the-burgundy-heirloom",
  },
  {
    name: "The Golden Reel",
    categories: ["Elegant"],
    status: "ready",
    slug: "the-golden-reel",
  },
  {
    name: "Modern Green",
    categories: ["Modern"],
    status: "soon",
    cover: "green",
    couple: ["Fajar", "Amelia"],
  },
];

export const demoUrl = (slug: string) => `/demo/${slug}?to=Budi+Santoso`;

export type Plan = {
  name: string;
  description: string;
  features: string[];
  /** Hanya satu paket yang dijual. Harganya ada di `price.ts`. */
  isAvailable: boolean;
};

export const plans: Plan[] = [
  {
    name: "Essential",
    description: "Semua yang dibutuhkan untuk undanganmu.",
    features: [
      "Semua tema, bebas diganti kapan saja",
      "Informasi acara dan Google Maps",
      "Hitung mundur dan musik latar",
      "Galeri sampai 10 foto",
      "RSVP online, ucapan, dan doa",
      "Amplop digital",
      "Nama dan link pribadi untuk setiap tamu",
    ],
    isAvailable: true,
  },
  {
    name: "Premium",
    description: "Untuk pengalaman undangan lebih lengkap.",
    features: ["Semua fitur Essential", "Fitur tambahan sedang disiapkan"],
    isAvailable: false,
  },
  {
    name: "Exclusive",
    description: "Untuk pengalaman yang lebih personal.",
    features: [
      "Semua fitur Premium",
      "Custom desain",
      "Video pembuka",
      "Domain khusus sesuai ketentuan",
      "Prioritas pengerjaan",
    ],
    isAvailable: false,
  },
];

export type Testimonial = {
  name: string;
  text: string;
  /** Tema yang dipakai, kalau diketahui */
  theme?: string;
  photo: string;
  /** Bagian foto yang ditampilkan (CSS object-position) */
  photoPosition: string;
  /** Karangan, jadi diberi label "Contoh". Hapus hanya untuk pelanggan asli. */
  isExample?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    name: "Rina & Budi",
    text: "Awalnya kami ragu menggunakan undangan digital, ternyata hasilnya jauh lebih bagus dari yang dibayangkan. Desainnya elegan, mudah dibagikan ke keluarga dan teman, serta semua informasi acara tersusun dengan rapi. Praktis banget!",
    photo: "/landing/testimoni-1.jpg",
    photoPosition: "50% 20%",
  },
  {
    name: "Nadia & Rizky",
    text: "Senang sekali memilih undangan digital ini! Tampilannya mewah, animasinya halus, dan musiknya membuat suasana undangan terasa lebih romantis. Banyak teman dan keluarga yang memuji desainnya.",
    photo: "/landing/testimoni-2.jpg",
    photoPosition: "50% 20%",
  },
  {
    name: "Dinda & Fajar",
    text: "Proses pembuatannya cepat dan hasilnya sangat memuaskan. Tamu undangan juga bisa langsung melihat lokasi acara melalui Google Maps dan mengonfirmasi kehadiran. Jadi lebih praktis tanpa harus repot mencetak undangan.",
    photo: "/landing/testimoni-3.jpg",
    photoPosition: "50% 20%",
  },
];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "Apakah bisa dicoba gratis?",
    answer:
      "Bisa. Setiap akun mendapat uji coba gratis 3 hari untuk satu undangan, dihitung sejak undangannya diterbitkan. Menyusun undangannya sendiri tidak dibatasi waktu.",
  },
  {
    question: "Berapa harganya?",
    answer: `${priceText} untuk satu undangan, dihitung sejak undangannya diaktifkan. Semua fitur yang tersedia sudah termasuk.`,
  },
  {
    question: "Apa yang terjadi setelah 3 hari?",
    answer:
      "Tamu tidak bisa membuka undangan untuk sementara, tetapi semua data Anda tetap tersimpan. Hubungi admin lewat WhatsApp dari halaman Undangan Saya untuk mengaktifkannya lagi.",
  },
  {
    question: "Apakah saya perlu bisa desain?",
    answer:
      "Tidak. Pilih tema, isi formulir, lalu lihat pratinjaunya. Semuanya bisa dikerjakan dari HP.",
  },
  {
    question: "Apakah tema bisa diganti setelah undangan jadi?",
    answer:
      "Bisa, kapan saja. Nama, acara, foto, dan daftar tamu Anda tidak berubah.",
  },
  {
    question: "Apakah nama tamu bisa ditulis di undangan?",
    answer:
      "Bisa. Masukkan daftar tamu, sampai 1.000 nama, dan setiap tamu mendapat link pribadi yang siap dikirim lewat WhatsApp.",
  },
  {
    question: "Apakah tamu perlu memasang aplikasi?",
    answer: "Tidak. Tamu cukup membuka link undangan di browser HP mereka.",
  },
];
