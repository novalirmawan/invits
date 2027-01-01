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
  onScroll = false,
}: {
  className: string;
  /** Jeda sebelum bunga pertama mekar */
  startMs?: number;
  /** Mekar saat digulir sampai terlihat */
  onScroll?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      data-muncul={onScroll ? "bunga" : undefined}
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

/** Pita film lurus yang berjalan, sebagai batas menuju ruang gelap. */
export function FilmEdge() {
  return <div aria-hidden="true" className="batas-film" />;
}

/** Sobekan kertas, sebagai batas dari ruang gelap menuju kertas. */
export function TornEdge() {
  return (
    <div aria-hidden="true" className="batas-sobek">
      <img src={`${ART}/sobek-bawah.webp`} alt="" loading="lazy" />
    </div>
  );
}

const KEY_ROWS = [10, 9, 8];

/** Mesin ketik di bawah kertas RSVP. Tutsnya bergerak bergantian. */
export function Typewriter() {
  return (
    <svg
      viewBox="0 0 400 214"
      aria-hidden="true"
      className="mesin-ketik"
      fill="none"
    >
      <defs>
        <linearGradient id="ketik-rol" x2="0" y2="1">
          <stop stopColor="#0d0704" />
          <stop offset=".35" stopColor="#5b4231" />
          <stop offset="1" stopColor="#0d0704" />
        </linearGradient>
        <linearGradient id="ketik-badan" x2="0" y2="1">
          <stop stopColor="#57351e" />
          <stop offset=".3" stopColor="#331c0f" />
          <stop offset="1" stopColor="#170b05" />
        </linearGradient>
      </defs>
      <path
        d="M40 12L8 2"
        stroke="#b98a4a"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x="2" y="12" width="20" height="26" rx="4" fill="#20120a" />
      <rect x="378" y="12" width="20" height="26" rx="4" fill="#20120a" />
      <rect
        x="18"
        y="8"
        width="364"
        height="34"
        rx="6"
        fill="url(#ketik-rol)"
      />
      <path
        d="M30 42H370L382 84L398 200Q399 214 384 214H16Q1 214 2 200L18 84Z"
        fill="url(#ketik-badan)"
      />
      <path d="M62 46H338L346 76H54Z" fill="#120804" />
      <path
        d="M100 76Q200 30 300 76"
        stroke="#b98a4a"
        strokeWidth="1.5"
        strokeDasharray="2 7"
      />
      <path d="M24 88H376" stroke="#b98a4a" strokeWidth="1.5" />
      {KEY_ROWS.flatMap((count, row) =>
        Array.from({ length: count }, (_, index) => {
          const x = 200 + (index - (count - 1) / 2) * 33;
          const y = 108 + row * 29;
          return (
            <g
              key={`${row}-${index}`}
              className="tuts"
              style={delay(((row * 7 + index * 5) % 13) * 210)}
            >
              <circle cx={x} cy={y + 2.5} r="11.5" fill="#0b0502" />
              <circle
                cx={x}
                cy={y}
                r="11"
                fill="#efdcbd"
                stroke="#b98a4a"
                strokeWidth="2.5"
              />
              <path
                d={`M${x - 3.5} ${y + 3.5}L${x} ${y - 4}L${x + 3.5} ${y + 3.5}`}
                stroke="#43230f"
                strokeWidth="1.5"
              />
            </g>
          );
        }),
      )}
      <rect
        x="110"
        y="190"
        width="180"
        height="13"
        rx="6.5"
        fill="#efdcbd"
        stroke="#b98a4a"
        strokeWidth="2"
      />
    </svg>
  );
}

/** Perangko dan cap pos di sudut kartu. */
export function Stamp() {
  return (
    <div aria-hidden="true" className="perangko">
      <span>
        <img src={`${ART}/kembang.webp`} alt="" loading="lazy" />
      </span>
      <svg
        viewBox="0 0 120 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <circle cx="30" cy="30" r="27" />
        <circle cx="30" cy="30" r="19" />
        <path d="M30 40C20 33 19 29 20 26A5 5 0 0 1 30 25A5 5 0 0 1 40 26C41 29 40 33 30 40Z" />
        {[14, 24, 34, 44].map((y) => (
          <path key={y} d={`M58 ${y}q8 -7 15 0t15 0t15 0t15 0`} />
        ))}
      </svg>
    </div>
  );
}

/** Deretan kursi bioskop, dengan sepasang penonton di tengah. */
export function Seats() {
  return (
    <div aria-hidden="true" className="kursi">
      <svg viewBox="0 0 200 110">
        <g className="penonton">
          <circle cx="82" cy="30" r="17" />
          <path d="M52 110V78Q52 52 82 52T112 78V110Z" />
        </g>
        <g className="penonton penonton-kanan">
          <path d="M101 36A17 18 0 1 1 135 36Q138 52 132 62H104Q98 52 101 36Z" />
          <path d="M92 110V82Q92 58 118 58T146 82V110Z" />
        </g>
      </svg>
    </div>
  );
}
