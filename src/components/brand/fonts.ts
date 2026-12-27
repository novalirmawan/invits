import { Cormorant_Garamond, DM_Sans } from "next/font/google";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--huruf-invits-serif",
});
const sans = DM_Sans({ subsets: ["latin"], variable: "--huruf-invits-sans" });

/**
 * Huruf dan warna merek untuk pembungkus halaman. Jangan dipakai di layout
 * utama, supaya undangan tamu tidak ikut mengunduh hurufnya.
 */
export const brandClass = `${serif.variable} ${sans.variable} bg-invits-gading font-invits-sans text-invits-arang`;
