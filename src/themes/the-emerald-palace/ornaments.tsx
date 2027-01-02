/* eslint-disable @next/next/no-img-element -- hiasan kecil yang sudah diperkecil */
import type { CSSProperties } from "react";

export const ART = "/tema/the-emerald-palace";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

/** Garis emas dengan ukiran bergaya arab di tengahnya */
export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 24"
      aria-hidden="true"
      className={`block h-auto ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path
        d="M100 5L105 12L100 19L95 12ZM78 12L0 11.4V12.6ZM122 12L200 11.4V12.6Z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M95 12C89 2 80 3 80 9C80 14 87 14 87 10M95 12C89 22 80 21 80 15M105 12C111 2 120 3 120 9C120 14 113 14 113 10M105 12C111 22 120 21 120 15M100 5C97 3 97 1 100 0C103 1 103 3 100 5M100 19C97 21 97 23 100 24C103 23 103 21 100 19" />
    </svg>
  );
}

/** Hiasan arabes di atas tulisan sampul */
export function Arabesque({ className = "" }: { className?: string }) {
  const half = (
    <path d="M50 46C36 44 28 34 32 26C36 19 46 24 41 31M50 46C40 36 40 26 50 16M50 40C44 36 30 40 22 46C16 50 6 50 0 49M32 26C24 24 20 30 24 34M41 20C38 12 44 8 50 4" />
  );
  return (
    <svg
      viewBox="-10 0 120 54"
      aria-hidden="true"
      className={`block h-auto ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      {half}
      <g transform="matrix(-1 0 0 1 100 0)">{half}</g>
      <path
        d="M50 0L52.500 4L50 8L47.500 4ZM50 46L53 50L50 54L47 50Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/** Serbuk emas yang melayang pelan */
export function GoldDust({ count = 12 }: { count?: number }) {
  return Array.from({ length: count }, (_, index) => (
    <span
      key={index}
      className="zamrud-serbuk"
      style={
        {
          left: `${(index * 61.8 + 7) % 100}%`,
          top: `${(index * 38.2 + 12) % 88}%`,
          "--besar": `${2 + ((index * 7) % 4)}px`,
          "--lama": `${6 + ((index * 5) % 6)}s`,
          "--mulai": `${-index * 1.3}s`,
        } as CSSProperties
      }
    />
  ));
}

/** Rangkaian lili dan mawar untuk sudut kiri bawah */
export function Lilies({
  className,
  startMs = 0,
}: {
  className: string;
  startMs?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
    >
      <img
        src={`${ART}/bunga.webp`}
        alt=""
        width={520}
        height={594}
        className="zamrud-mekar h-auto w-full"
        style={delay(startMs)}
      />
    </div>
  );
}

/** Dua pelepah palem dari sudut kiri atas, bergoyang tidak bersamaan */
export function Fronds({
  className,
  startMs = 0,
}: {
  className: string;
  startMs?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`zamrud-pelepah pointer-events-none absolute ${className}`}
      style={delay(startMs)}
    >
      <img src={`${ART}/pelepah.webp`} alt="" width={420} height={427} />
      <img src={`${ART}/pelepah.webp`} alt="" width={420} height={427} />
    </div>
  );
}
