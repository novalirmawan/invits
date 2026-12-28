"use client";
/* eslint-disable @next/next/no-img-element -- gambar pemandangan disusun berlapis
   dan berbeda untuk layar sempit, jadi memakai <picture> biasa */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ART, Bouquet } from "./bouquet";

/** Kalau jaringan lambat, animasi tetap mulai setelah selama ini. */
const MAX_WAIT_MS = 6000;

/**
 * Pembuka tema: gerbang taman terbuka, pandangan maju ke paviliun, lalu nama
 * pasangan muncul. Urutan waktunya ada di theme.css. Tanpa animasi, yang
 * tampil langsung pemandangan akhirnya.
 */
export function GardenScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Gambar disiapkan selama tamu masih melihat sampul.
  useEffect(() => {
    const images = [...(sceneRef.current?.querySelectorAll("img") ?? [])];
    const timer = setTimeout(() => setIsReady(true), MAX_WAIT_MS);
    Promise.allSettled(images.map((image) => image.decode())).then(() =>
      setIsReady(true),
    );
    return () => clearTimeout(timer);
  }, []);

  function skip() {
    for (const animation of sceneRef.current?.getAnimations({
      subtree: true,
    }) ?? []) {
      // Kepak kupu-kupu tidak pernah selesai, jadi dibiarkan.
      if (animation.effect?.getComputedTiming().endTime !== Infinity) {
        animation.finish();
      }
    }
    setIsDone(true);
  }

  return (
    <section
      ref={sceneRef}
      data-siap={isReady || undefined}
      onAnimationEnd={(event) => {
        if (event.animationName === "taman-gerbang-lewat") setIsDone(true);
      }}
      className="taman relative overflow-clip bg-taman-kertas"
    >
      <div aria-hidden="true" className="taman-lapis taman-latar">
        <Backdrop name="latar" />
      </div>

      <div aria-hidden="true" className="taman-lapis">
        <div className="taman-paviliun absolute inset-0">
          <img
            src={`${ART}/paviliun.webp`}
            alt=""
            width={800}
            height={820}
            className="absolute top-[39.9%] left-[37.8%] w-[24.4%] max-w-none"
          />
          <img
            src={`${ART}/kolam.webp`}
            alt=""
            width={720}
            height={220}
            className="absolute top-[82.5%] left-[38.4%] w-[23.2%] max-w-none"
          />
        </div>
      </div>

      <Tree className="taman-pohon-kiri left-0" />
      <Tree className="taman-pohon-kanan right-0" mirrored />

      <Butterfly className="taman-kupu-satu top-[47%] left-[16%] w-11 text-taman-terakota md:left-[36%] md:w-14" />
      <Butterfly className="taman-kupu-dua top-[41%] left-[76%] w-9 text-taman-emas md:left-[62%] md:w-12" />
      <Butterfly className="taman-kupu-tiga top-[70%] left-[68%] w-8 text-taman-bata md:left-[57%] md:w-10" />

      <Bouquet
        shape="corner"
        startMs={4300}
        className="absolute -bottom-8 -left-10 w-48 -scale-y-100 md:w-80"
      />
      <Bouquet
        shape="corner"
        startMs={4450}
        className="absolute -right-10 -bottom-8 w-48 -scale-100 md:w-80"
      />

      <div className="relative z-10 flex h-full flex-col">{children}</div>

      <div aria-hidden="true" className="taman-kabut absolute inset-0" />

      <div
        aria-hidden="true"
        className="taman-gerbang pointer-events-none absolute inset-0 z-20"
      >
        <div className="taman-lapis">
          <Door className="taman-pintu-kiri left-[41.19%]" />
          <Door className="taman-pintu-kanan left-[49.72%]" mirrored />
          <Backdrop name="gerbang" />
        </div>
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

      {isReady && !isDone && (
        <button
          type="button"
          onClick={skip}
          className="taman-lewati fixed left-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30 min-h-12 rounded-full bg-taman-kertas/95 px-6 font-semibold text-taman-bata shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-taman-bata"
        >
          Lewati
        </button>
      )}
    </section>
  );
}

function Backdrop({ name }: { name: "latar" | "gerbang" }) {
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 5/8)"
        srcSet={`${ART}/${name}-sempit.webp`}
      />
      <img
        src={`${ART}/${name}-lebar.webp`}
        alt=""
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
      className={`taman-kupu absolute z-10 ${className}`}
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
