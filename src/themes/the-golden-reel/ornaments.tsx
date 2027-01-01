/* eslint-disable @next/next/no-img-element -- hiasan kecil yang sudah diperkecil */
import type { CSSProperties } from "react";

export const ART = "/tema/the-golden-reel";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

/**
 * Susunan bunga untuk sudut kiri atas, dalam persen dari kotaknya. Yang
 * ditulis lebih dulu ada di belakang.
 */
const FLOWERS = [
  { art: "ranting", left: 40, top: -16, width: 50, turn: 38 },
  { art: "ranting", left: -18, top: 42, width: 50, turn: 140 },
  { art: "ranting", left: 26, top: 20, width: 46, turn: 92 },
  { art: "ranting", left: 44, top: 4, width: 42, turn: 66 },
  { art: "ranting", left: 2, top: 42, width: 42, turn: 118 },
  { art: "rangkaian", left: 12, top: -18, width: 66, turn: 62 },
  { art: "rangkaian", left: -22, top: 14, width: 66, turn: 128 },
  { art: "kembang", left: 24, top: 22, width: 30, turn: 20 },
  { art: "kembang", left: -6, top: -4, width: 36, turn: -30 },
  { art: "kembang", left: 52, top: -4, width: 24, turn: 70 },
];

/** Bunga di sudut: mekar satu per satu, lalu terus bergoyang. */
export function Blossoms({
  className,
  startMs = 0,
}: {
  className: string;
  /** Jeda sebelum bunga pertama mekar */
  startMs?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute aspect-square ${className}`}
    >
      {FLOWERS.map(({ art, left, top, width, turn }, index) => (
        <img
          key={index}
          src={`${ART}/${art}.webp`}
          alt=""
          className="rol-mekar absolute h-auto max-w-none"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              "--putar": `${turn}deg`,
              "--goyang": `${3200 + ((index * 700) % 2300)}ms`,
              ...delay(startMs + index * 80),
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Piringan film yang berputar. */
export function Reel({ className }: { className: string }) {
  return (
    <img
      src={`${ART}/rol.webp`}
      alt=""
      width={420}
      height={420}
      className={`rol-putar ${className}`}
    />
  );
}

/** Kamera atau proyektor. Pantulan cahaya berputar di piringannya. */
export function Machine({
  art,
  className,
}: {
  art: "kamera" | "proyektor";
  className: string;
}) {
  return (
    <div className={`rol-mesin rol-mesin-${art} ${className}`}>
      <img src={`${ART}/${art}.webp`} alt="" className="size-full" />
      <div className="rol-mesin-piringan">
        <div>
          <span className="rol-pantulan" />
        </div>
      </div>
    </div>
  );
}

/** Titik debu yang melayang di dalam cahaya. */
export function Dust({ count = 12 }: { count?: number }) {
  return Array.from({ length: count }, (_, index) => (
    <span
      key={index}
      className="rol-debu"
      style={
        {
          left: `${(index * 37 + 9) % 100}%`,
          top: `${(index * 53 + 18) % 90}%`,
          "--besar": `${2 + (index % 3)}px`,
          "--lama": `${6000 + ((index * 1300) % 5000)}ms`,
          ...delay(-index * 900),
        } as CSSProperties
      }
    />
  ));
}

/** Cacat khas pemutaran film lama: goresan, kotoran, kedipan, dan butiran. */
export function OldFilm() {
  return (
    <div aria-hidden="true" className="film-tua">
      <div className="film-butir" />
      <i className="film-goresan" />
      <i className="film-goresan" />
      <i className="film-goresan" />
      <svg viewBox="0 0 40 40" className="film-kotoran">
        <path d="M6 9Q9 5 12 8T10 13Q6 14 6 9M29 24L31 23L32 26L30 27ZM20 33Q27 27 33 35" />
      </svg>
      <svg viewBox="0 0 40 40" className="film-kotoran">
        <path d="M8 30Q5 20 14 22T22 12M30 7L33 8L31 11ZM34 31A1.4 1.4 0 1 1 34 30.9" />
      </svg>
      <div className="film-tanda" />
      <div className="film-kedip" />
    </div>
  );
}

/** Garis hias bergaya judul film lama. */
export function Flourish({ className = "" }: { className?: string }) {
  const half = (
    <>
      <path d="M103 18C107 7 124 5 125 15C125 23 113 22 115 15" />
      <path d="M121 20C130 30 146 27 149 18C147 13 140 15 142 20" />
      <path d="M152 17L197 18L152 19Z" fill="currentColor" stroke="none" />
    </>
  );
  return (
    <svg
      viewBox="0 0 200 36"
      aria-hidden="true"
      className={`block h-auto ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path
        d="M100 2Q95 9 100 15Q105 9 100 2ZM100 20Q96 27 100 34Q104 27 100 20Z"
        fill="currentColor"
        stroke="none"
      />
      {half}
      <g transform="matrix(-1 0 0 1 200 0)">{half}</g>
    </svg>
  );
}

/** Lembar kalender di antara dua garis. */
export function CalendarMark({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2.5 before:h-px before:w-12 before:bg-current after:h-px after:w-12 after:bg-current ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
        <path
          d="M6 1.5H8V4H16V1.5H18V4H20A2 2 0 0 1 22 6V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V6A2 2 0 0 1 4 4H6ZM4 7.5V9H20V7.5ZM12 19L8.3 15.4A2.2 2.2 0 0 1 12 12.8A2.2 2.2 0 0 1 15.7 15.4Z"
          fillRule="evenodd"
        />
      </svg>
    </div>
  );
}

/** Papan klaket di antara dua garis. */
export function Clapper({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 before:h-px before:w-16 before:bg-current after:h-px after:w-16 after:bg-current ${className}`}
    >
      <svg viewBox="0 0 32 32" className="size-8" fill="currentColor">
        <path
          d="M3 13.5H29V27A2 2 0 0 1 27 29H5A2 2 0 0 1 3 27ZM13 17.5V25L20 21.2Z"
          fillRule="evenodd"
        />
        <path
          className="rol-klaket"
          d="M2.6 8.6L27.4 3L28.5 7.6L3.6 13.2ZM8 8.3L10.6 10.8L13.6 10.1L11 7.6ZM15.5 6.6L18.1 9.1L21.1 8.4L18.5 5.9Z"
          fillRule="evenodd"
        />
      </svg>
    </div>
  );
}

/** Tanda bahwa halaman bisa digulir, berupa simbol saja. */
export function ScrollArrow({ startMs }: { startMs: number }) {
  return (
    <svg
      viewBox="0 0 24 14"
      aria-hidden="true"
      className="bioskop-panah bioskop-masuk pointer-events-none"
      style={delay(startMs)}
    >
      <path d="M3 3L12 11L21 3" />
    </svg>
  );
}
