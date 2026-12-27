import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import type { Metadata } from "next";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { sections } from "@/data/landing";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--huruf-invits-serif",
});
const sans = DM_Sans({ subsets: ["latin"], variable: "--huruf-invits-sans" });

export const metadata: Metadata = {
  title: "Invits | Undangan Digital Elegan untuk Momen Spesialmu",
  description:
    "Buat undangan pernikahan digital dengan desain modern, mewah, dan mudah dibagikan. Coba gratis 3 hari.",
};

export default function Home() {
  return (
    <div
      data-halaman="depan"
      className={`${serif.variable} ${sans.variable} bg-invits-gading font-invits-sans text-invits-arang`}
    >
      <Navbar items={sections} />
      <main>
        <Hero />
        <TemplateGallery />
      </main>
      <Footer />
    </div>
  );
}
