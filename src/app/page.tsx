import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import type { Metadata } from "next";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { Pricing } from "@/components/landing/pricing";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { Testimonials } from "@/components/landing/testimonials";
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
        <Features />
        <HowItWorks />
        <Pricing />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
