import type { CSSProperties, ReactNode } from "react";
import { LEAF_PATH } from "./branch";

const CENTER = 160;
const RADIUS = 122;
const LEAVES_PER_SIDE = 13;

/** Dua ranting yang tumbuh dari bawah dan bertemu di atas, dengan isi di tengah. */
export function Wreath({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg
        viewBox="0 0 320 320"
        aria-hidden="true"
        data-muncul="tumbuh"
        className="size-full"
      >
        <HalfWreath />
        <g transform={`matrix(-1 0 0 1 ${CENTER * 2} 0)`}>
          <HalfWreath />
        </g>
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

function HalfWreath() {
  return (
    <>
      <path
        className="ranting-batang"
        pathLength={1}
        d={`M${CENTER} ${CENTER + RADIUS}A${RADIUS} ${RADIUS} 0 0 0 ${CENTER} ${CENTER - RADIUS}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {Array.from({ length: LEAVES_PER_SIDE }, (_, i) => {
        // Sudut dari bawah (90 derajat) naik lewat sisi kanan ke atas.
        const degrees = 82 - (i / (LEAVES_PER_SIDE - 1)) * 160;
        const radians = (degrees * Math.PI) / 180;
        const x = CENTER + RADIUS * Math.cos(radians);
        const y = CENTER + RADIUS * Math.sin(radians);
        // Daun mengikuti arah tumbuh, bergantian condong ke luar dan ke dalam.
        const angle = degrees - 90 + (i % 2 ? -38 : 38);
        const scale = 0.62 - (i / LEAVES_PER_SIDE) * 0.2;
        return (
          <g
            key={i}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`}
          >
            <path
              className="ranting-daun"
              style={{ "--urutan": i } as CSSProperties}
              d={LEAF_PATH}
              fill="currentColor"
              fillOpacity={i % 3 === 0 ? 0.5 : 0.8}
            />
          </g>
        );
      })}
    </>
  );
}
