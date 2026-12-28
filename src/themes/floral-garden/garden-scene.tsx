"use client";
/* eslint-disable @next/next/no-img-element -- gambar pemandangan disusun berlapis
   dan berbeda untuk layar sempit, jadi memakai <picture> biasa */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ART, Bouquet } from "./bouquet";

/** Kalau jaringan lambat, animasi tetap mulai setelah selama ini. */
const MAX_WAIT_MS = 6000;

/** Titik jatuh, jeda, dan lama jatuhnya kelopak. */
const PETALS = [
  { left: 8, delay: 1200, fall: 7000 },
  { left: 22, delay: 3600, fall: 8200 },
  { left: 37, delay: 2100, fall: 7600 },
  { left: 51, delay: 5200, fall: 8800 },
  { left: 64, delay: 1700, fall: 7300 },
  { left: 78, delay: 4300, fall: 8000 },
  { left: 91, delay: 2800, fall: 7800 },
];

/**
 * Pembuka tema: pandangan menembus gerbang dan dua lorong bunga sampai ke
 * paviliun, lalu panel nama pasangan mengembang. Urutan waktunya ada di
 * theme.css. Tanpa animasi, yang tampil langsung panel akhirnya.
 */
export function GardenScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null);
  const [isReady, setIsReady] = useState(false);

  // Gambar disiapkan selama tamu masih melihat sampul.
  useEffect(() => {
    const images = [...(sceneRef.current?.querySelectorAll("img") ?? [])];
    const timer = setTimeout(() => setIsReady(true), MAX_WAIT_MS);
    Promise.allSettled(images.map((image) => image.decode())).then(() =>
      setIsReady(true),
    );
    return () => clearTimeout(timer);
  }, []);

  return (
    <section
      ref={sceneRef}
      data-siap={isReady || undefined}
      className="taman relative isolate overflow-clip bg-taman-kertas"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Lapisan paling belakang */}
        <div className="taman-lapis taman-latar">
          <Backdrop name="latar" />
        </div>
        <div className="taman-lapis taman-paviliun">
          <img
            src={`${ART}/paviliun.webp`}
            alt=""
            fetchPriority="low"
            width={800}
            height={820}
            className="absolute top-[33.75%] left-[36.01%] w-[27.97%] max-w-none"
          />
          <img
            src={`${ART}/kolam.webp`}
            alt=""
            fetchPriority="low"
            width={720}
            height={220}
            className="absolute top-[82%] left-[37.41%] w-[25.17%] max-w-none"
          />
        </div>

        {/* Bingkai taman yang masuk setelah pandangan sampai di paviliun */}
        <Tree className="taman-pohon-kiri left-0" />
        <Tree className="taman-pohon-kanan right-0" mirrored />
        <div className="taman-sulur absolute inset-x-0 -top-5" />
        <Bouquet
          shape="spray"
          startMs={8000}
          className="absolute -bottom-20 left-1/2 w-52 -translate-x-1/2 md:w-72"
        />
        <Bouquet
          shape="corner"
          startMs={7600}
          className="absolute -bottom-6 -left-8 w-52 -scale-y-100 md:w-88"
        />
        <Bouquet
          shape="corner"
          startMs={7750}
          className="absolute -right-8 -bottom-6 w-52 -scale-100 md:w-88"
        />

        {/* Lapisan yang ditembus, dari yang terjauh */}
        <div className="taman-lapis taman-lewat taman-lorong-dua">
          <Backdrop name="lorong-dua" />
        </div>
        <div className="taman-lapis taman-lewat taman-lorong-satu">
          <Backdrop name="lorong-satu" />
        </div>
        <div className="taman-lapis taman-lewat taman-gerbang">
          <Door className="taman-pintu-kiri left-[41.19%]" />
          <Door className="taman-pintu-kanan left-[49.72%]" mirrored />
          <Backdrop name="gerbang" />
        </div>
        <div className="taman-lewat taman-bunga-depan absolute inset-0">
          <Bouquet
            shape="corner"
            startMs={250}
            className="absolute -top-10 -left-10 w-52 md:w-96"
          />
          <Bouquet
            shape="corner"
            startMs={400}
            className="absolute -top-10 -right-10 w-52 -scale-x-100 md:w-96"
          />
          <Bouquet
            shape="corner"
            startMs={550}
            className="absolute -bottom-10 -left-10 w-52 -scale-y-100 md:w-96"
          />
          <Bouquet
            shape="corner"
            startMs={700}
            className="absolute -right-10 -bottom-10 w-52 -scale-100 md:w-96"
          />
        </div>

        {PETALS.map(({ left, delay, fall }) => (
          <span
            key={left}
            className="taman-kelopak"
            style={
              {
                left: `${left}%`,
                "--tunda": `${delay}ms`,
                "--lama": `${fall}ms`,
              } as CSSProperties
            }
          />
        ))}
        <Butterfly className="taman-kupu-satu top-[52%] left-[14%] w-12 text-taman-terakota md:left-[34%] md:w-16" />
        <Butterfly className="taman-kupu-dua top-[34%] left-[74%] w-10 text-taman-emas md:left-[62%] md:w-14" />
        <Butterfly className="taman-kupu-tiga top-[72%] left-[70%] w-9 text-taman-bata md:left-[58%] md:w-12" />
      </div>

      <div className="taman-panel">
        <div aria-hidden="true" className="taman-panel-kertas" />
        <PanelEdge className="top-0" />
        <PanelEdge className="bottom-0 -scale-y-100" />
        <span aria-hidden="true" className="taman-panel-sisi left-0" />
        <span aria-hidden="true" className="taman-panel-sisi right-0" />
        <div className="relative flex size-full flex-col items-center justify-center px-8 text-center">
          {children}
        </div>
      </div>
    </section>
  );
}

/** Garis berukir di tepi panel. Bentuknya sama dengan mask di theme.css. */
function PanelEdge({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 400 64"
      aria-hidden="true"
      className={`taman-panel-tepi absolute inset-x-0 w-full overflow-visible ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      {[1, -1].map((side) => (
        <path
          key={side}
          pathLength={1}
          transform={side === 1 ? undefined : "translate(400) scale(-1 1)"}
          d="M200 2C160 2 140 22 98 20C74 19 62 12 50 24C44 30 46 38 38 42C28 47 2 40 2 64"
        />
      ))}
    </svg>
  );
}

function Backdrop({
  name,
}: {
  name: "latar" | "lorong-dua" | "lorong-satu" | "gerbang";
}) {
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 5/8)"
        srcSet={`${ART}/${name}-sempit.webp`}
      />
      <img
        src={`${ART}/${name}-lebar.webp`}
        alt=""
        fetchPriority="low"
        className="absolute inset-y-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
      />
    </picture>
  );
}

function Door({
  className,
  mirrored,
}: {
  className: string;
  mirrored?: boolean;
}) {
  return (
    <div className={`absolute top-[28.1%] w-[9.09%] ${className}`}>
      <img
        src={`${ART}/pintu.webp`}
        alt=""
        fetchPriority="low"
        width={260}
        height={1090}
        className={`w-full max-w-none ${mirrored ? "-scale-x-100" : ""}`}
      />
    </div>
  );
}

function Tree({
  className,
  mirrored,
}: {
  className: string;
  mirrored?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`taman-pohon absolute bottom-0 ${className}`}
    >
      <img
        src={`${ART}/pohon.webp`}
        alt=""
        fetchPriority="low"
        width={420}
        height={1125}
        className={`h-full w-auto max-w-none ${mirrored ? "-scale-x-100" : ""}`}
      />
    </div>
  );
}

function Butterfly({ className }: { className: string }) {
  const wing =
    "M0 -2C8 -24 30 -30 38 -22C44 -14 32 0 20 2C32 4 34 18 26 23C16 28 4 14 0 4Z";
  return (
    <svg
      viewBox="-42 -34 84 64"
      aria-hidden="true"
      className={`taman-kupu absolute ${className}`}
    >
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <g className="kupu-sayap">
            <path
              d={wing}
              fill="currentColor"
              stroke="#4a2b20"
              strokeWidth="2"
            />
            <path
              d="M3 -3L28 -20M3 -1L31 -10M3 3L22 15"
              stroke="#4a2b20"
              strokeWidth="1.2"
              fill="none"
            />
            <circle cx="30" cy="-17" r="2.4" fill="#fff6e8" />
            <circle cx="23" cy="17" r="2" fill="#fff6e8" />
          </g>
        </g>
      ))}
      <path
        d="M0 -8V14M0 -8Q-3 -18 -9 -21M0 -8Q3 -18 9 -21"
        stroke="#4a2b20"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
