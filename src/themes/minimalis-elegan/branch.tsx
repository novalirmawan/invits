import type { CSSProperties } from "react";

const LEAVES = 9;
export const LEAF_PATH = "M0 0C18 -20 52 -20 78 0C52 14 18 14 0 0Z";

/** Titik dan arah pada batang melengkung (kurva Bezier kuadratik). */
function pointOnStem(t: number) {
  const [x0, y0, x1, y1, x2, y2] = [30, 390, 60, 180, 200, 30];
  const u = 1 - t;
  return {
    x: u * u * x0 + 2 * u * t * x1 + t * t * x2,
    y: u * u * y0 + 2 * u * t * y1 + t * t * y2,
    angle:
      (Math.atan2(
        u * (y1 - y0) + t * (y2 - y1),
        u * (x1 - x0) + t * (x2 - x1),
      ) *
        180) /
      Math.PI,
  };
}

type Props = {
  className: string;
  /** "sampul" tumbuh saat halaman dibuka, "gulir" saat terlihat di layar */
  grows: "sampul" | "gulir";
};

/** Hiasan ranting daun yang tumbuh. Gerakannya ada di theme.css. */
export function Branch({ className, grows }: Props) {
  return (
    <svg
      viewBox="0 0 260 400"
      aria-hidden="true"
      data-tumbuh={grows === "sampul" ? "" : undefined}
      data-muncul={grows === "gulir" ? "tumbuh" : undefined}
      className={className}
    >
      <path
        className="ranting-batang"
        pathLength={1}
        d="M30 390Q60 180 200 30"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {Array.from({ length: LEAVES }, (_, i) => {
        const t = 0.16 + (i / (LEAVES - 1)) * 0.84;
        const { x, y, angle } = pointOnStem(t);
        const isTip = i === LEAVES - 1;
        const turn = isTip ? 0 : i % 2 ? 42 : -42;
        const scale = 1.15 - t * 0.45;
        return (
          <g
            key={i}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(angle + turn).toFixed(1)}) scale(${scale.toFixed(2)})`}
          >
            <path
              className="ranting-daun"
              style={{ "--urutan": i } as CSSProperties}
              d={LEAF_PATH}
              fill="currentColor"
              fillOpacity={i % 3 === 0 ? 0.55 : 0.85}
            />
          </g>
        );
      })}
    </svg>
  );
}
