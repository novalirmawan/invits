/* eslint-disable @next/next/no-img-element -- ilustrasi yang sudah diperkecil,
   dan sebagian berbeda untuk layar sempit */
import type { CSSProperties, ReactNode } from "react";

export const ART = "/tema/tradisional-sunda";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

/**
 * Urutan dalam gelombang. Semua hiasan memakai ketukan yang sama (theme.css),
 * hanya bergeser sedikit, jadi geraknya merambat seirama.
 */
const wave = (order: number) => ({ "--giliran": order }) as CSSProperties;

type Placed = {
  className: string;
  order?: number;
  /** Baru bergerak saat terlihat di layar. Dipakai di isi undangan. */
  onScroll?: boolean;
};

/** Penanda untuk OrnamentWatcher */
export const watched = (onScroll?: boolean) =>
  onScroll ? { "data-hias": "" } : {};

/**
 * Ukiran kayu utuh di tepi atas atau bawah. Sedikit lebih lebar dari layar,
 * jadi ujungnya habis di tepi layar.
 */
export function Carving({
  shape,
  className = "",
  onScroll,
}: {
  shape: "atas" | "bawah";
  className?: string;
  onScroll?: boolean;
}) {
  const isTop = shape === "atas";
  return (
    <div
      aria-hidden="true"
      {...watched(onScroll)}
      className={`pointer-events-none absolute -inset-x-[3.6%] ${className}`}
    >
      <img
        src={`${ART}/${isTop ? "gapura" : "pojok"}.webp`}
        alt=""
        width={1200}
        height={isTop ? 501 : 332}
        className={`sunda-ukir h-auto w-full max-w-none ${isTop ? "" : "sunda-ukir-bawah"}`}
      />
    </div>
  );
}

/** Rangkaian kamboja yang bergoyang. */
export function Flowers({ className, order = 0, onScroll }: Placed) {
  return (
    <div
      aria-hidden="true"
      {...watched(onScroll)}
      className={`pointer-events-none absolute ${className}`}
    >
      <div className="sunda-mekar" style={wave(order)}>
        <img
          src={`${ART}/bunga.webp`}
          alt=""
          width={560}
          height={465}
          style={wave(order)}
          className="sunda-goyang h-auto w-full max-w-none"
        />
      </div>
    </div>
  );
}

/** Ranting daun dari sisi kanan. Sisi kiri memakai cerminannya. */
export function Branch({ className, order = 0, onScroll }: Placed) {
  return (
    <div
      aria-hidden="true"
      {...watched(onScroll)}
      className={`pointer-events-none absolute ${className}`}
    >
      <div className="sunda-mekar sunda-dari-kanan" style={wave(order)}>
        <img
          src={`${ART}/ranting.webp`}
          alt=""
          width={480}
          height={292}
          style={wave(order)}
          className="sunda-goyang sunda-dari-kanan h-auto w-full max-w-none"
        />
      </div>
    </div>
  );
}

/** Lentera gantung yang berayun dan berpendar. */
export function Lantern({ className, order = 0, onScroll }: Placed) {
  return (
    <div
      aria-hidden="true"
      {...watched(onScroll)}
      className={`pointer-events-none absolute ${className}`}
    >
      <div className="sunda-turun" style={wave(order)}>
        <div className="sunda-ayun relative" style={wave(order)}>
          <span className="sunda-pendar absolute" style={wave(order)} />
          <span className="absolute bottom-full left-1/2 h-[60svh] w-0.5 -translate-x-1/2 bg-sunda-jati" />
          <img
            src={`${ART}/lentera.webp`}
            alt=""
            width={240}
            height={491}
            className="relative h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}

/** Awan mega mendung yang bergeser pelan. */
export function Cloud({ className, order = 0, onScroll }: Placed) {
  return (
    <img
      src={`${ART}/awan.webp`}
      alt=""
      width={420}
      height={150}
      {...watched(onScroll)}
      style={wave(order)}
      className={`sunda-awan pointer-events-none absolute h-auto max-w-none ${className}`}
    />
  );
}

/** Teratai kecil di atas judul */
export function Lotus({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 120 48"
      aria-hidden="true"
      className={`text-sunda-emas ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M60 4C70 14 70 26 60 34C50 26 50 14 60 4Z" fill="#f0c988" />
      <path d="M60 36C70 36 80 28 80 14C73 16 69 20 67 25M60 36C50 36 40 28 40 14C47 16 51 20 53 25" />
      <path d="M62 40C78 42 92 36 94 24C86 24 81 28 78 32M58 40C42 42 28 36 26 24C34 24 39 28 42 32" />
      <path d="M94 38C102 40 108 36 116 38M26 38C18 40 12 36 4 38M52 45H68" />
    </svg>
  );
}

/** Garis pemisah dengan simpul di tengah */
export function Divider({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 14"
      aria-hidden="true"
      className={`mx-auto w-36 text-sunda-emas ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M4 7H58M102 7H156" />
      <path d="M80 7C74 -1 66 1 66 7S74 15 80 7S94 1 94 7S86 15 80 7Z" />
      <circle cx="80" cy="7" r="2" fill="currentColor" />
    </svg>
  );
}

const FRAME =
  "M150 5C156 22 176 31 197 34C223 38 237 52 241 74C264 77 284 93 287 122V370Q287 395 262 395H38Q13 395 13 370V122C16 93 36 77 59 74C63 52 77 38 103 34C124 31 144 22 150 5Z";

/** Bingkai foto berlekuk seperti gapura. Bentuknya sama dengan mask di CSS. */
export function ArchFrame({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative aspect-3/4 ${className}`}>
      <div className="sunda-bingkai flex size-full items-center justify-center bg-sunda-gading">
        {children}
      </div>
      <svg
        viewBox="0 0 300 400"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible text-sunda-emas"
        fill="none"
        stroke="currentColor"
      >
        <path d={FRAME} strokeWidth="6" />
        <path
          d={FRAME}
          strokeWidth="1.6"
          transform="translate(-10.5 -14) scale(1.07)"
        />
      </svg>
    </div>
  );
}

/** Gambar pertama atau terakhir dari perjalanan, sesuai bentuk layar. */
export function SceneImage({
  name,
  className = "",
  isLazy = false,
}: {
  name: "awal" | "akhir";
  className?: string;
  isLazy?: boolean;
}) {
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 1/1)"
        srcSet={`${ART}/${name}-tegak.webp`}
      />
      <img
        src={`${ART}/${name}-lebar.webp`}
        alt=""
        fetchPriority="low"
        loading={isLazy ? "lazy" : undefined}
        className={`sunda-gambar ${className}`}
      />
    </picture>
  );
}
