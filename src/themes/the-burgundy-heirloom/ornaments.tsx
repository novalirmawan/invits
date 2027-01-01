/* eslint-disable @next/next/no-img-element -- hiasan kecil yang sudah diperkecil */
import type { CSSProperties } from "react";

export const ART = "/tema/the-burgundy-heirloom";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

/**
 * Susunan bunga untuk sudut kiri atas, dalam persen dari kotaknya. Yang
 * ditulis lebih dulu ada di belakang.
 */
const FLOWERS = [
  { art: "rangkaian", left: 46, top: -12, width: 52, turn: 62 },
  { art: "rangkaian", left: -14, top: 46, width: 52, turn: -96 },
  { art: "rangkaian", left: 30, top: 24, width: 50, turn: 112 },
  { art: "rangkaian", left: 14, top: 36, width: 46, turn: 170 },
  { art: "mawar-merah", left: 58, top: -6, width: 31, turn: 40 },
  { art: "mawar-merah", left: -6, top: 60, width: 31, turn: -25 },
  { art: "mawar-krem", left: 38, top: -3, width: 32, turn: 15 },
  { art: "mawar-krem", left: -3, top: 38, width: 33, turn: -50 },
  { art: "rangkaian", left: -10, top: -10, width: 62, turn: -8 },
  { art: "mawar-krem", left: 38, top: 24, width: 24, turn: 120 },
  { art: "mawar-merah", left: 18, top: 28, width: 34, turn: 75 },
];

type RosesProps = {
  className: string;
  /** Jeda sebelum mawar pertama mekar */
  startMs?: number;
  /** Mekar saat digulir sampai terlihat, bukan langsung */
  onScroll?: boolean;
};

/** Mawar di sudut: mekar satu per satu, lalu terus bergoyang tertiup angin. */
export function Roses({ className, startMs = 0, onScroll }: RosesProps) {
  return (
    <div
      aria-hidden="true"
      data-muncul={onScroll ? "mekar" : undefined}
      className={`pointer-events-none absolute aspect-square ${className}`}
    >
      {FLOWERS.map(({ art, left, top, width, turn }, index) => (
        <img
          key={index}
          src={`${ART}/${art}.webp`}
          alt=""
          className="romansa-mekar absolute h-auto max-w-none"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              "--putar": `${turn}deg`,
              "--goyang": `${3200 + ((index * 700) % 2300)}ms`,
              ...delay(startMs + index * 90),
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Sepasang mawar kecil di kedua sudut atas, di depan tirai. */
export function TopRoses({
  startMs = 0,
  onScroll,
}: Omit<RosesProps, "className">) {
  return (
    <>
      <Roses
        startMs={startMs}
        onScroll={onScroll}
        className="-top-1 -left-2 w-24 md:-top-3 md:-left-3 md:w-44"
      />
      <Roses
        startMs={startMs + 150}
        onScroll={onScroll}
        className="-top-1 -right-2 w-24 -scale-x-100 md:-top-3 md:-right-3 md:w-44"
      />
    </>
  );
}

/** Titik jatuh, jeda, dan lama jatuhnya kelopak. */
const PETALS = [
  { left: 12, wait: 0, fall: 8200 },
  { left: 30, wait: 2400, fall: 9000 },
  { left: 47, wait: 1000, fall: 8600 },
  { left: 66, wait: 3600, fall: 9400 },
  { left: 84, wait: 500, fall: 8000 },
  { left: 22, wait: 5200, fall: 8800 },
  { left: 57, wait: 6300, fall: 8300 },
  { left: 92, wait: 4600, fall: 9200 },
];

/** Kelopak mawar yang terus berjatuhan. */
export function Petals({
  startMs = 0,
  count = 5,
}: {
  startMs?: number;
  count?: number;
}) {
  return PETALS.slice(0, count).map(({ left, wait, fall }) => (
    <span
      key={left}
      className="romansa-kelopak"
      style={
        {
          left: `${left}%`,
          "--lama": `${fall}ms`,
          ...delay(startMs + wait),
        } as CSSProperties
      }
    />
  ));
}

/** Kelopak yang menemani tamu dari aula sampai penutup, tanpa terputus. */
export function FallingPetals() {
  return (
    <div
      aria-hidden="true"
      className="romansa-gugur pointer-events-none fixed inset-0 z-20 overflow-clip"
    >
      <Petals startMs={4600} count={PETALS.length} />
    </div>
  );
}

/** Garis hias emas. */
export function Flourish({ className = "" }: { className?: string }) {
  return (
    <img
      src={`${ART}/garis.webp`}
      alt=""
      width={640}
      height={177}
      className={`h-auto ${className}`}
    />
  );
}

/** Tanda bahwa halaman bisa digulir, berupa simbol saja. */
export function ScrollArrow({ startMs }: { startMs: number }) {
  return (
    <svg
      viewBox="0 0 24 14"
      aria-hidden="true"
      className="aula-panah aula-masuk pointer-events-none"
      style={delay(startMs)}
    >
      <path d="M3 3L12 11L21 3" />
    </svg>
  );
}
