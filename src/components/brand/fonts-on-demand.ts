import { Cormorant_Garamond, DM_Sans } from "next/font/google";

// Next.js memuat halaman "tidak ditemukan" bersama semua halaman, termasuk
// undangan tamu. Tanpa preload, hurufnya baru diunduh saat benar-benar tampil.
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--huruf-invits-serif",
  preload: false,
});
const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--huruf-invits-sans",
  preload: false,
});

/** Sama dengan `brandClass`, khusus untuk halaman "tidak ditemukan". */
export const onDemandBrandClass = `${serif.variable} ${sans.variable} bg-invits-gading font-invits-sans text-invits-arang`;
