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

type Placed = { className: string; order?: number };

/**
 * Ukiran kayu untuk sudut kiri atas. Sudut lain memakai cerminannya. Bentuk
 * "gapura" menyambung dengan cerminannya di tengah.
 */
export function CarvedCorner({
  shape = "pojok",
  className,
  order = 0,
}: Placed & { shape?: "pojok" | "gapura" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
    >
      <img
        src={`${ART}/${shape}.webp`}
        alt=""
        width={640}
        height={shape === "gapura" ? 922 : 747}
        style={wave(order)}
        className={`sunda-ukir w-full max-w-none ${shape === "gapura" ? "h-full" : "h-auto"}`}
      />
    </div>
  );
}

/**
 * Rangkaian kamboja yang bergoyang. "bunga" untuk sudut kiri bawah layar,
 * "sanding" untuk ditempel di bingkai.
 */
export function Flowers({
  shape = "bunga",
  className,
  order = 0,
}: Placed & { shape?: "bunga" | "sanding" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
    >
      <div className="sunda-mekar" style={wave(order)}>
        <img
          src={`${ART}/${shape}.webp`}
          alt=""
          width={560}
          height={shape === "bunga" ? 530 : 452}
          style={wave(order)}
          className="sunda-goyang h-auto w-full max-w-none"
        />
      </div>
    </div>
  );
}

/** Lentera gantung yang berayun dan berpendar. */
export function Lantern({ className, order = 0 }: Placed) {
  return (
    <div
      aria-hidden="true"
      className={`sunda-turun pointer-events-none absolute ${className}`}
      style={wave(order)}
    >
      <div className="sunda-ayun relative" style={wave(order)}>
        <span className="sunda-pendar absolute" style={wave(order)} />
        <img
          src={`${ART}/lentera.webp`}
          alt=""
          width={200}
          height={650}
          className="relative h-auto w-full"
        />
      </div>
    </div>
  );
}

const CLOUD =
  "M4 66C26 68 34 60 42 54C30 36 52 20 68 32C70 8 108 4 116 26C134 12 160 26 152 48C166 40 180 50 176 60C190 62 204 66 226 62C200 78 40 80 4 66Z";

/** Awan mega mendung: garis lengkung berlapis. */
export function Cloud({ className, order = 0 }: Placed) {
  return (
    <svg
      viewBox="0 0 230 80"
      aria-hidden="true"
      style={wave(order)}
      className={`sunda-awan pointer-events-none absolute text-sunda-emas ${className}`}
    >
      <path d={CLOUD} fill="#f3cf98" />
      <path
        d={CLOUD}
        fill="#f9e2bd"
        transform="translate(20 13) scale(0.82 0.8)"
      />
      <path
        d={CLOUD}
        fill="#fdf0d9"
        transform="translate(42 27) scale(0.62 0.6)"
      />
      <path
        d="M104 54C92 54 88 40 100 36C112 32 122 44 114 54M100 47C104 45 107 49 104 52M62 60C52 58 52 46 62 46C70 46 72 55 66 58M146 62C138 58 142 48 150 50C157 52 156 60 151 61"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.6"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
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
