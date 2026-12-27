// Isi halaman depan. Teks, kategori, dan tema yang tampil diubah di sini.

/** Hanya bagian yang sudah ada di halaman. */
export const sections = [
  { id: "beranda", label: "Beranda" },
  { id: "tema", label: "Pilihan Tema" },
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
