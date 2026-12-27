import { ArrowRight, Gem, Heart, Play, Zap } from "lucide-react";
import Link from "next/link";
import { demoUrl } from "@/data/landing";
import { PhoneMockup } from "./phone-mockup";
import { container, outlineButton, solidButton } from "./styles";
import { Decoration, ReadyCover } from "./theme-cover";

const benefits = [
  { icon: Gem, label: "Desain Premium" },
  { icon: Zap, label: "Mudah & Cepat" },
  { icon: Heart, label: "Siap Dibagikan" },
];

export function Hero() {
  return (
    <section
      id="beranda"
      className="scroll-mt-18 overflow-hidden bg-[radial-gradient(60rem_30rem_at_85%_20%,#eadfce,transparent),linear-gradient(115deg,#f7f4ee_35%,#efe6da_60%,#f9f6f1_75%,#ece1d3)]"
    >
      <div
        className={`${container} grid items-center gap-12 pt-12 pb-14 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:py-16`}
      >
        <div>
          <p className="text-sm font-medium tracking-[0.14em] text-invits-cokelat uppercase">
            Platform undangan digital
          </p>
          <h1 className="mt-4 font-invits-serif text-[2.875rem] leading-[0.98] font-semibold text-balance text-invits-cokelat-tua sm:text-6xl lg:text-7xl">
            Undangan Digital Elegan untuk Momen Spesialmu
          </h1>
          <p className="mt-5 max-w-lg text-lg text-pretty text-invits-redup">
            Buat undangan pernikahan dengan desain modern, mewah, dan mudah
            dibagikan. Coba gratis 3 hari.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={solidButton}>
              Buat Undangan Sekarang
              <ArrowRight aria-hidden className="size-5" />
            </Link>
            <Link href={demoUrl("minimalis-elegan")} className={outlineButton}>
              <Play aria-hidden className="size-4.5" />
              Lihat Demo
            </Link>
          </div>
          <ul className="mt-9 grid grid-cols-3 gap-3 sm:flex sm:gap-8">
            {benefits.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex flex-col items-center gap-2 text-center text-sm font-medium sm:flex-row sm:text-left"
              >
                <Icon
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-6 shrink-0 text-invits-emas"
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-lg px-2 pb-4">
          <Decoration
            src="/landing/ranting-putih.svg"
            className="-top-4 -left-10 w-[46%] -rotate-20 sm:-left-14"
          />
          <PhoneMockup className="relative z-10 ml-[14%] w-[50%] -rotate-3">
            <ReadyCover
              slug="minimalis-elegan"
              name="Minimalis Elegan"
              sizes="(min-width: 64rem) 15rem, 50vw"
              isPriority
            />
          </PhoneMockup>
          <PhoneMockup className="absolute top-[11%] right-[3%] w-[43%] rotate-5">
            <ReadyCover
              slug="modern-mewah"
              name="Modern Mewah"
              sizes="(min-width: 64rem) 13rem, 43vw"
            />
          </PhoneMockup>
          <Decoration
            src="/landing/ranting-putih.svg"
            className="-right-6 -bottom-8 z-20 w-[36%] rotate-12 -scale-x-100"
          />
        </div>
      </div>
    </section>
  );
}
