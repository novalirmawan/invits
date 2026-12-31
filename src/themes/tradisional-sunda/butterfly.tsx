import type { CSSProperties } from "react";
import { watched } from "./ornaments";

/** Warna sayap: bagian dalam, bagian luar, dan tepinya. */
const COLORS = {
  jingga: ["#ffd166", "#f08a24", "#5a2a12"],
  biru: ["#d9f3ff", "#4fa8e0", "#1d3f66"],
  putih: ["#fffdf4", "#f6d58a", "#8a5a1f"],
} as const;

/** Rute terbangnya ada di theme.css. */
type Route = "hinggap" | "atap" | "dahan" | "pagar" | "sampul" | "bebas";

/** Satu sisi sayap. Sisi lainnya memakai cerminannya. */
function Wing({ color }: { color: keyof typeof COLORS }) {
  const [inner, outer, edge] = COLORS[color];
  const id = `sunda-sayap-${color}`;
  return (
    <svg viewBox="0 0 52 76" className="block w-full overflow-visible">
      <radialGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        cx="2"
        cy="38"
        r="52"
      >
        <stop offset="0.1" stopColor={inner} />
        <stop offset="0.8" stopColor={outer} />
      </radialGradient>
      <g fill={`url(#${id})`} stroke={edge} strokeLinejoin="round">
        <path
          strokeWidth="3"
          d="M1 39C12 40 27 42 33 50C39 58 34 72 24 73C14 74 4 60 1 43Z"
        />
        <path
          strokeWidth="3.4"
          d="M1 36C5 18 21 3 41 3C52 3 51 14 46 24C40 36 22 42 1 40Z"
        />
        <path
          fill="none"
          strokeWidth="1.1"
          opacity="0.7"
          d="M2 37 38 9M2 38 44 19M2 39 34 33M3 42 29 54M3 43 23 66"
        />
      </g>
      <g fill="#fffaf0">
        <circle cx="42" cy="8" r="1.7" />
        <circle cx="46" cy="14" r="1.5" />
        <circle cx="31" cy="61" r="1.6" />
        <circle cx="26" cy="68" r="1.4" />
      </g>
    </svg>
  );
}

/**
 * Kupu-kupu yang mengepakkan sayap sambil terbang mengikuti rutenya. Yang
 * "hinggap" datang bersama tamu, lalu beristirahat di bunga.
 */
export function Butterfly({
  route,
  color = "jingga",
  className,
  order = 0,
  onScroll,
}: {
  route: Route;
  color?: keyof typeof COLORS;
  className: string;
  order?: number;
  onScroll?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      {...watched(onScroll)}
      className={`pointer-events-none absolute ${className}`}
    >
      <div
        data-rute={route}
        className="sunda-kupu"
        style={{ "--giliran": order } as CSSProperties}
      >
        <div className="sunda-kupu-badan relative">
          <div className="sunda-sayap absolute left-1/2 w-1/2">
            <Wing color={color} />
          </div>
          <div className="sunda-sayap sunda-sayap-kiri absolute right-1/2 w-1/2">
            <div className="-scale-x-100">
              <Wing color={color} />
            </div>
          </div>
          <svg
            viewBox="0 0 104 76"
            className="relative block w-full overflow-visible"
            fill="none"
            stroke={COLORS[color][2]}
            strokeLinecap="round"
          >
            <path
              strokeWidth="1.4"
              d="M51 26C49 16 44 10 39 8M53 26C55 16 60 10 65 8"
            />
            <path strokeWidth="5" d="M52 29V56" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Kupu-kupu yang menemani tamu dari sesudah pembuka sampai akhir undangan.
 * Mereka terbang di layar, bukan di satu bagian. Gerak mendatar dan tegaknya
 * berbeda lama, jadi jalurnya tidak terasa berulang.
 */
export function Flock() {
  return (
    <div
      aria-hidden="true"
      className="sunda-kawanan pointer-events-none fixed inset-0 z-20 overflow-clip"
    >
      {(["jingga", "biru", "putih"] as const).map((color, index) => (
        <div
          key={color}
          className="sunda-melintas absolute inset-0"
          style={{ "--giliran": index } as CSSProperties}
        >
          <div className="sunda-naik-turun absolute inset-0">
            <Butterfly
              route="bebas"
              color={color}
              order={index}
              className="top-0 left-0 w-10 md:w-13"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
