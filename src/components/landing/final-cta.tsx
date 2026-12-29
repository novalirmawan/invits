import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { container } from "./styles";

export function FinalCta() {
  return (
    <section
      aria-labelledby="judul-ajakan"
      className="relative isolate overflow-clip bg-invits-cokelat-tua text-white"
    >
      <Image
        src="/landing/cincin.jpg"
        alt=""
        fill
        sizes="(min-width: 64rem) 100vw, 250vw"
        className="-z-20 object-cover object-[72%_50%]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#2f1c13]/55 via-[#2f1c13]/85 to-[#2f1c13]/90 lg:bg-linear-to-r lg:from-[#2f1c13]/95 lg:via-[#2f1c13]/75 lg:to-[#2f1c13]/25" />
      <div className={`${container} pt-16 pb-56 lg:py-28`}>
        <div className="animasi-muncul max-w-xl">
          <h2
            id="judul-ajakan"
            className="font-invits-serif text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl lg:text-6xl"
          >
            Wujudkan Undangan Impianmu Bersama Invits
          </h2>
          <p className="mt-4 text-pretty text-[#f3ebdf] sm:text-lg">
            Buat undangan digital elegan, praktis, dan berkesan untuk momen
            spesial dalam hidupmu.
          </p>
          <Link
            href="/undangan/baru"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-invits-gading px-6 font-medium text-invits-cokelat-tua transition duration-200 hover:bg-white active:scale-[0.98] motion-reduce:transition-none max-sm:w-full"
          >
            Mulai Buat Undangan Sekarang
            <ArrowRight aria-hidden className="size-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
