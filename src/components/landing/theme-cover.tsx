import Image from "next/image";
import type { ShowcaseTheme } from "@/data/landing";

type SoonTheme = Extract<ShowcaseTheme, { status: "soon" }>;

/** Tangkapan layar sampul tema yang sudah jadi. */
export function ReadyCover({
  slug,
  name,
  sizes,
  isPriority = false,
}: {
  slug: string;
  name: string;
  sizes: string;
  isPriority?: boolean;
}) {
  return (
    <Image
      src={`/landing/tema-${slug}.webp`}
      alt={`Sampul undangan tema ${name}`}
      width={720}
      height={1520}
      sizes={sizes}
      preload={isPriority}
      className="size-full object-cover"
    />
  );
}

const styles = {
  floral: "bg-[#fdf5f1] text-[#5b3a34]",
  green: "bg-linear-to-b from-[#1d3a2c] to-[#12271d] text-[#f1ead9]",
  nusantara: "bg-linear-to-b from-[#3a2115] to-[#23130c] text-[#f0d9a8]",
};

/** Gambaran sampul untuk tema yang belum jadi. */
export function SoonCover({ cover, couple }: Pick<SoonTheme, "cover" | "couple">) {
  const branch = cover === "floral" ? "merah-muda" : "daun";
  return (
    <div
      className={`relative flex size-full items-center justify-center ${styles[cover]}`}
    >
      {cover === "nusantara" ? (
        <Decoration
          src="/landing/ornamen-nusantara.svg"
          className="top-1/2 left-1/2 w-[135%] max-w-none -translate-1/2"
        />
      ) : (
        <>
          <Decoration
            src={`/landing/ranting-${branch}.svg`}
            className="-top-[6%] -right-[16%] w-[72%] rotate-180"
          />
          <Decoration
            src={`/landing/ranting-${branch}.svg`}
            className="-bottom-[6%] -left-[16%] w-[72%]"
          />
        </>
      )}
      <p className="relative text-center font-invits-serif text-[13cqw] leading-[0.95] font-semibold italic">
        {couple[0]}
        <span className="block text-[9cqw]">&amp;</span>
        {couple[1]}
      </p>
    </div>
  );
}

export function Decoration({
  src,
  className,
}: {
  src: string;
  className: string;
}) {
  return (
    // Gambar SVG kecil tidak perlu diperkecil lagi oleh next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`pointer-events-none absolute ${className}`}
    />
  );
}
