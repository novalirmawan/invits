/* eslint-disable @next/next/no-img-element -- hiasan kecil disusun berlapis */
import type { CSSProperties } from "react";

export const ART = "/tema/ethereal-bloom";

export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

/** Garis hias dari rancangan. Warnanya mengikuti warna tulisan. */
export function Flourish({
  name = "bawah",
  className = "",
}: {
  name?: "atas" | "bawah" | "garis";
  className?: string;
}) {
  const ratio = { atas: "306/70", bawah: "318/58", garis: "322/34" }[name];
  const mask = `url("${ART}/hias-${name}.webp") center / 100% 100% no-repeat`;
  // Bayangan dan garis tepi tidak tampak pada elemen yang memakai mask, jadi
  // gambarnya ada di dalam.
  return (
    <span
      aria-hidden="true"
      style={{ aspectRatio: ratio }}
      className={`mekar-hias block ${className}`}
    >
      <span
        style={{ mask, WebkitMask: mask }}
        className="block size-full bg-current"
      />
    </span>
  );
}

/** Rangkaian bunga yang bergoyang pelan dari tangkainya. */
export function Flowers({
  name,
  className,
  isFirst = false,
  isLazy = false,
  startMs = 0,
}: {
  name: string;
  className: string;
  isFirst?: boolean;
  /** Di bagian setelah pembuka, baru diunduh saat tamu mendekat */
  isLazy?: boolean;
  startMs?: number;
}) {
  return (
    <span aria-hidden="true" className={className} style={delay(startMs)}>
      <img
        src={`${ART}/${name}.webp`}
        alt=""
        className="w-full max-w-none"
        loading={isLazy ? "lazy" : undefined}
        fetchPriority={isFirst ? "high" : undefined}
        decoding="async"
      />
    </span>
  );
}

const PETALS = [
  [6, 11, 0, 0.9],
  [18, 14, 5.2, 0.6],
  [29, 12, 8.4, 0.8],
  [41, 15, 2.6, 0.55],
  [54, 13, 10.1, 0.75],
  [66, 16, 6.7, 0.6],
  [77, 12, 3.4, 0.95],
  [88, 14, 9.3, 0.7],
  [95, 15, 1.2, 0.6],
];

/** Kelopak yang terbawa angin. */
export function Petals() {
  return PETALS.map(([left, duration, offset, size]) => (
    <span
      key={left}
      className="mekar-kelopak"
      style={
        {
          left: `${left}%`,
          "--lama": `${duration}s`,
          "--mulai": `${-offset}s`,
          "--besar": size,
        } as CSSProperties
      }
    />
  ));
}

const BIRDS = [
  [0, 0, 1],
  [34, 15, 0.72],
  [62, 4, 0.85],
  [84, 24, 0.55],
];

export function Birds() {
  return (
    <div className="mekar-burung">
      {BIRDS.map(([x, y, size], index) => (
        <svg
          key={x}
          viewBox="0 0 24 12"
          style={
            {
              left: x,
              top: y,
              width: 20 * size,
              "--mulai": `${index * -0.23}s`,
            } as CSSProperties
          }
        >
          <path d="M0 4Q6 0 12 7Q18 0 24 4Q17 3 12 10Q7 3 0 4Z" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Kupu-kupu kecil yang terbang masuk lalu hinggap sambil mengepak. Letaknya
 * diatur lewat className, arah datangnya lewat --dari.
 */
export function Butterfly({
  className = "",
  from = "-40vw, -9rem",
  tilt = 0,
  startMs = 0,
}: {
  className?: string;
  from?: string;
  /** Kemiringan saat hinggap, dalam derajat */
  tilt?: number;
  startMs?: number;
}) {
  return (
    <span
      aria-hidden="true"
      data-muncul="hinggap"
      className={`senja-kupu ${className}`}
      style={
        {
          "--dari": from,
          "--miring": `${tilt}deg`,
          ...delay(startMs),
        } as CSSProperties
      }
    >
      <span>
        <i />
        <i />
      </span>
    </span>
  );
}

const FIREFLIES = [
  [8, 62, 0],
  [19, 38, 1.7],
  [27, 74, 3.1],
  [38, 55, 0.8],
  [47, 80, 2.4],
  [58, 46, 3.8],
  [66, 69, 1.2],
  [76, 34, 2.9],
  [84, 58, 0.4],
  [93, 76, 2.1],
];

/** Kunang-kunang di taman malam. */
export function Fireflies() {
  return FIREFLIES.map(([left, top, start]) => (
    <span
      key={left}
      className="senja-kunang"
      style={
        {
          left: `${left}%`,
          top: `${top}%`,
          "--mulai": `${-start}s`,
        } as CSSProperties
      }
    />
  ));
}

/** Nada di tombol musik. Kelopak di belakangnya digambar di sections.css. */
export function MusicNote() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="senja-nada">
      <path d="M9 17.2V6.4L18 4.2V15" />
      <ellipse cx="6.8" cy="17.4" rx="2.6" ry="2" />
      <ellipse cx="15.8" cy="15.2" rx="2.6" ry="2" />
      <path d="M4 4L20 20" className="senja-nada-mati" />
    </svg>
  );
}

/** Ikon menu bawah, bertema taman dan surat. */
export const menuIcons = {
  mempelai:
    "M9 9.8A5.1 5.1 0 1 0 9 20A5.1 5.1 0 1 0 9 9.8M15 9.8A5.1 5.1 0 1 0 15 20A5.1 5.1 0 1 0 15 9.8M12 7.2C8.8 5 9.4 2.6 11 2.6Q12 2.7 12 3.8Q12 2.7 13 2.6C14.6 2.6 15.2 5 12 7.2Z",
  acara:
    "M4 5.5H20V20.5H4ZM8 3.2V7.2M16 3.2V7.2M12 13.8C10 12 10.6 9.9 12 9.9S14 12 12 13.8C13.8 11.8 15.9 12.4 15.9 13.8S13.8 15.8 12 13.8C14 15.6 13.4 17.7 12 17.7S10 15.6 12 13.8C10.2 15.8 8.1 15.2 8.1 13.8S10.2 11.8 12 13.8",
  galeri:
    "M4.5 21V10.5A7.5 7.5 0 0 1 19.5 10.5V21ZM5 18L9.5 13.2L12.6 16.4L15 14L19 18M14.6 9.6H14.7",
  rsvp: "M20.5 3C11 4 6.5 9.5 5.8 17.5L4 21M20.5 3C21 10.5 15.5 15.8 6.4 14.9M9.6 11H15",
  hadiah:
    "M3 6H21V19H3ZM3.3 6.4L9.6 11.6M20.7 6.4L14.4 11.6M12 15.4C8.4 13 9 10 10.8 10Q12 10.1 12 11.3Q12 10.1 13.2 10C15 10 15.6 13 12 15.4Z",
};
