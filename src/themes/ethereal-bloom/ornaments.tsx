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
  startMs = 0,
}: {
  name: string;
  className: string;
  isFirst?: boolean;
  startMs?: number;
}) {
  return (
    <span aria-hidden="true" className={className} style={delay(startMs)}>
      <img
        src={`${ART}/${name}.webp`}
        alt=""
        className="w-full max-w-none"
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
