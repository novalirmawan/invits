import type { Metadata } from "next";
import { brandClass } from "@/components/brand/fonts";
import { AccountStatusProvider } from "@/components/landing/account-status";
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
import { getActiveThemes } from "@/lib/active-themes";

const title = "Invits | Undangan Digital Elegan untuk Momen Spesialmu";
const description =
  "Buat undangan pernikahan digital dengan desain modern, mewah, dan mudah dibagikan. Coba gratis 3 hari.";
// Diisi otomatis oleh Vercel, dan ikut berubah saat domain asli dipasang.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: domain ? new URL(`https://${domain}`) : undefined,
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Invits",
    url: "/",
    title,
    description,
    images: [
      {
        url: "/landing/bagikan.jpg",
        width: 1200,
        height: 630,
        alt: "Contoh undangan digital Invits di dua layar HP",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export default async function Home() {
  const activeThemes = await getActiveThemes();
  return (
    <div data-halaman="depan" className={brandClass}>
      <AccountStatusProvider>
        <Navbar items={sections} />
        <main>
          <Hero />
          <TemplateGallery activeThemes={activeThemes} />
          <Features />
          <HowItWorks />
          <Pricing />
          <Testimonials />
          <Faq />
          <FinalCta />
        </main>
        <Footer />
      </AccountStatusProvider>
    </div>
  );
}
