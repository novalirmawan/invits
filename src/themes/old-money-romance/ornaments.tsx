/* eslint-disable @next/next/no-img-element -- hiasan kecil yang sudah diperkecil */
import type { CSSProperties } from "react";

export const ART = "/tema/old-money-romance";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

/** Mawar tambahan di belakang rangkaian utama, dalam persen dari kotaknya. */
const ROSES = [
  { art: "mawar-krem", left: 62, top: 52, width: 36, turn: 20 },
  { art: "mawar-merah", left: 4, top: 66, width: 30, turn: -30 },
];

type RosesProps = {
  className: string;
  /** Jeda sebelum mawar pertama mekar */
  startMs?: number;
  /** Mekar saat digulir sampai terlihat, bukan langsung */
  onScroll?: boolean;
};

/** Rangkaian mawar yang mekar satu per satu. */
export function Roses({ className, startMs = 0, onScroll }: RosesProps) {
  return (
    <div
      aria-hidden="true"
      data-muncul={onScroll ? "mekar" : undefined}
      className={`pointer-events-none absolute aspect-square ${className}`}
    >
      {ROSES.map(({ art, left, top, width, turn }, index) => (
        <img
          key={art}
          src={`${ART}/${art}.webp`}
          alt=""
          className="romansa-mekar absolute h-auto max-w-none"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              "--putar": `${turn}deg`,
              ...delay(startMs + 250 + index * 200),
            } as CSSProperties
          }
        />
      ))}
      <img
        src={`${ART}/rangkaian.webp`}
        alt=""
        width={620}
        height={547}
        className="romansa-mekar absolute top-0 left-0 h-auto w-[88%] max-w-none"
        style={delay(startMs)}
      />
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
