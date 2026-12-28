/* eslint-disable @next/next/no-img-element -- hiasan kecil yang sudah diperkecil */
import type { CSSProperties } from "react";

export const ART = "/tema/floral-garden";

type Flower = {
  art: "peoni" | "peoni-krem" | "anemon" | "putih" | "ranting";
  /** Titik tengah dan lebar, dalam persen dari kotak rangkaian */
  x: number;
  y: number;
  size: number;
  turn?: number;
};

/** Rangkaian untuk sudut kiri atas. Sudut lain memakai cerminannya. */
const CORNER: Flower[] = [
  { art: "ranting", x: 66, y: 24, size: 25, turn: 78 },
  { art: "ranting", x: 22, y: 68, size: 25, turn: 192 },
  { art: "ranting", x: 52, y: 50, size: 22, turn: 128 },
  { art: "putih", x: 60, y: 10, size: 25 },
  { art: "anemon", x: 11, y: 52, size: 29 },
  { art: "peoni", x: 26, y: 22, size: 46 },
  { art: "peoni-krem", x: 47, y: 30, size: 29, turn: 40 },
  { art: "putih", x: 30, y: 47, size: 22, turn: 70 },
];

/** Rangkaian kecil untuk menempel di bingkai. */
const SPRAY: Flower[] = [
  { art: "ranting", x: 82, y: 44, size: 24, turn: 74 },
  { art: "ranting", x: 18, y: 44, size: 24, turn: -74 },
  { art: "ranting", x: 68, y: 26, size: 20, turn: 36 },
  { art: "ranting", x: 32, y: 26, size: 20, turn: -36 },
  { art: "anemon", x: 28, y: 54, size: 26 },
  { art: "putih", x: 73, y: 54, size: 24 },
  { art: "peoni", x: 50, y: 52, size: 38 },
];

type Props = {
  shape: "corner" | "spray";
  className: string;
  /** Jeda sebelum bunga pertama mekar */
  startMs?: number;
  /** Mekar saat digulir sampai terlihat, bukan langsung */
  onScroll?: boolean;
};

/** Bunga-bunga yang mekar satu per satu. Gerakannya ada di theme.css. */
export function Bouquet({ shape, className, startMs = 0, onScroll }: Props) {
  return (
    <div
      aria-hidden="true"
      data-muncul={onScroll ? "mekar" : undefined}
      className={`pointer-events-none aspect-square ${className}`}
    >
      {(shape === "corner" ? CORNER : SPRAY).map((flower, index) => (
        <img
          key={index}
          src={`${ART}/${flower.art}.webp`}
          alt=""
          width={flower.art === "ranting" ? 200 : 240}
          height={flower.art === "ranting" ? 318 : 240}
          className="bunga-mekar absolute h-auto max-w-none"
          style={
            {
              left: `${flower.x - flower.size / 2}%`,
              top: `${flower.y - (flower.size / 2) * (flower.art === "ranting" ? 1.59 : 1)}%`,
              width: `${flower.size}%`,
              "--putar": `${flower.turn ?? 0}deg`,
              "--tunda": `${startMs + index * 110}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
