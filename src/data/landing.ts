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
  | { status: "soon"; cover: "floral" | "green" | "nusantara"; couple: [string, string] }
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
    categories: ["Floral"],
    status: "soon",
    cover: "floral",
    couple: ["Dimas", "Sinta"],
  },
  {
    name: "Modern Green",
    categories: ["Modern"],
    status: "soon",
    cover: "green",
    couple: ["Fajar", "Amelia"],
  },
  {
    name: "Traditional Nusantara",
    categories: ["Traditional"],
    status: "soon",
    cover: "nusantara",
    couple: ["Andi", "Rani"],
  },
];

export const demoUrl = (slug: string) => `/demo/${slug}?to=Budi+Santoso`;

export type Plan = {
  name: string;
  description: string;
  /** Rupiah */
  price: number;
  features: string[];
  isRecommended?: boolean;
  /** Belum bisa dipilih */
  isSoon?: boolean;
};

/** Selama `true`, halaman menulis bahwa harganya belum berlaku. */
export const arePricesExamples = true;

export const plans: Plan[] = [
  {
    name: "Essential",
    description: "Untuk undangan simpel dan elegan.",
    price: 49_000,
    features: [
      "Pilihan template standar",
      "Informasi acara",
      "Countdown event",
      "Google Maps",
      "Musik latar",
    ],
  },
  {
    name: "Premium",
    description: "Untuk pengalaman undangan lebih lengkap.",
    price: 99_000,
    features: [
      "Semua fitur Essential",
      "RSVP online",
      "Galeri foto",
      "Wedding gift",
      "Ucapan dan doa",
      "Custom nama tamu",
    ],
    isRecommended: true,
  },
  {
    name: "Exclusive",
    description: "Untuk pengalaman yang lebih personal.",
    price: 149_000,
    features: [
      "Semua fitur Premium",
      "Custom desain",
      "Video pembuka",
      "Domain khusus sesuai ketentuan",
      "Prioritas pengerjaan",
    ],
    isSoon: true,
  },
];

export type Testimonial = {
  name: string;
  text: string;
  theme: string;
  photo: string;
  /** Bagian foto yang ditampilkan (CSS object-position) */
  photoPosition: string;
};

/** Selama `true`, setiap testimoni diberi label "Contoh". */
export const areTestimonialsExamples = true;

export const testimonials: Testimonial[] = [
  {
    name: "Rizal & Aisyah",
    text: "Desainnya elegan, fiturnya lengkap, dan prosesnya sangat mudah. Tamu-tamu juga suka banget dengan undangan digital kami.",
    theme: "Minimalis Elegan",
    photo: "/landing/pasangan.jpg",
    photoPosition: "50% 20%",
  },
  {
    name: "Dimas & Sinta",
    text: "Isi datanya cukup dari HP. Konfirmasi kehadiran langsung terkumpul, jadi kami tidak perlu bertanya satu per satu.",
    theme: "Modern Mewah",
    photo: "/landing/cincin.jpg",
    photoPosition: "74% 50%",
  },
  {
    name: "Fajar & Amelia",
    text: "Setiap tamu mendapat link dengan namanya sendiri. Rasanya tetap personal walaupun dikirim lewat WhatsApp.",
    theme: "Minimalis Elegan",
    photo: "/landing/buket.webp",
    photoPosition: "50% 50%",
  },
];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "Apakah bisa dicoba gratis?",
    answer:
      "Bisa. Setiap akun mendapat uji coba gratis 3 hari untuk satu undangan, dihitung sejak undangannya diterbitkan. Menyusun undangannya sendiri tidak dibatasi waktu.",
  },
  {
    question: "Apa yang terjadi setelah 3 hari?",
    answer:
      "Tamu tidak bisa membuka undangan untuk sementara, tetapi semua data Anda tetap tersimpan. Hubungi admin lewat WhatsApp dari dashboard untuk mengaktifkannya lagi.",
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
