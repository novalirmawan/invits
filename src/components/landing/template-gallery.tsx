"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  categories,
  type Category,
  demoUrl,
  type ShowcaseTheme,
  showcaseThemes,
} from "@/data/landing";
import { UseThemeLink } from "@/components/use-theme-link";
import { Carousel } from "./carousel";
import { PhoneMockup } from "./phone-mockup";
import { SectionHeading } from "./section-heading";
import { container, smallSolidButton } from "./styles";
import { ReadyCover, SoonCover } from "./theme-cover";

const ALL = "Semua Tema";

type Props = {
  /** Kode tema yang boleh dipilih. `null` berarti semuanya. */
  activeThemes: string[] | null;
};

export function TemplateGallery({ activeThemes }: Props) {
  const [selected, setSelected] = useState<Category | typeof ALL>(ALL);
  const matches = showcaseThemes.filter(
    (theme) =>
      (selected === ALL || theme.categories.includes(selected)) &&
      (theme.status !== "ready" ||
        !activeThemes ||
        activeThemes.includes(theme.slug)),
  );

  return (
    <section
      id="tema"
      aria-labelledby="judul-tema"
      className="scroll-mt-18 overflow-clip bg-white py-16 lg:py-24"
    >
      <div className={container}>
        <SectionHeading
          id="judul-tema"
          title="Temukan Desain yang Mewakili Ceritamu"
          description="Pilih dari berbagai tema undangan elegan, modern, dan sesuai dengan gaya acaramu."
        />
        <div
          role="group"
          aria-label="Kategori tema"
          className="-mx-5 mt-8 flex gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        >
          {[ALL, ...categories].map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selected === category}
              onClick={() => setSelected(category as typeof selected)}
              className="min-h-11 shrink-0 rounded-full border border-invits-taupe px-5 text-sm font-medium transition-colors hover:border-invits-cokelat aria-pressed:border-invits-cokelat aria-pressed:bg-invits-cokelat aria-pressed:text-white"
            >
              {category}
            </button>
          ))}
        </div>
        <div className="animasi-muncul mt-8">
          {matches.length > 0 ? (
            // Kunci baru mengembalikan posisi geser ke awal.
            <Carousel key={selected} label="Pilihan tema">
              {matches.map((theme) => (
                <TemplateCard key={theme.name} theme={theme} />
              ))}
            </Carousel>
          ) : (
            <p className="mx-auto max-w-md rounded-2xl border border-invits-garis bg-invits-gading px-6 py-12 text-center text-invits-redup">
              Tema {selected} sedang kami siapkan. Sementara itu, lihat kategori
              lainnya.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function TemplateCard({ theme }: { theme: ShowcaseTheme }) {
  return (
    <li className="relative flex w-[64vw] max-w-60 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-invits-garis bg-invits-gading transition-shadow first:ml-auto last:mr-auto hover:shadow-lg lg:w-[calc((100%-4rem)/5)] lg:max-w-none">
      <div className="h-64 overflow-hidden bg-linear-to-b from-[#ece3d7] to-[#e2d6c6] px-[19%] pt-6 lg:h-60">
        <PhoneMockup>
          {theme.status === "ready" ? (
            <ReadyCover slug={theme.slug} name={theme.name} sizes="10rem" />
          ) : (
            <SoonCover cover={theme.cover} couple={theme.couple} />
          )}
        </PhoneMockup>
      </div>
      <div className="flex grow flex-col items-center px-3 pt-4 pb-5 text-center">
        <h3 className="font-semibold">{theme.name}</h3>
        <p className="mt-1.5 rounded-full bg-invits-garis px-3 py-0.5 text-sm">
          {theme.categories[0]}
        </p>
        <div className="mt-4 flex grow flex-col items-center justify-end gap-1">
          {theme.status === "ready" ? (
            <>
              <UseThemeLink
                slug={theme.slug}
                name={theme.name}
                className={smallSolidButton}
              />
              <Link
                href={demoUrl(theme.slug)}
                className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium underline-offset-4 hover:underline"
              >
                Lihat Demo
                <span className="sr-only"> {theme.name}</span>
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </>
          ) : (
            <p className="my-auto text-sm text-invits-redup">Segera hadir</p>
          )}
        </div>
      </div>
    </li>
  );
}
