"use client";
/* eslint-disable @next/next/no-img-element -- hiasan disusun berlapis */

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ART, GoldDust } from "./ornaments";
import { blowAway } from "./photo-dust";

/** Lima gapura berjajar cukup untuk layar yang paling lebar. */
const ARCHES = [-2, -1, 0, 1, 2];

type Props = {
  photoUrl?: string;
  photoAlt: string;
  /** Tampil di dalam bingkai kalau belum ada foto */
  initials: string;
  /** Nama dan tanggal di atas bingkai */
  children: ReactNode;
  /** Nama tamu di bawah bingkai */
  guest: ReactNode;
};

/**
 * Sampul berupa gapura marmer. Di baliknya terlihat istana yang sama dengan
 * bagian pembuka, jadi latarnya sengaja tembus pandang.
 */
export function Gate({ photoUrl, photoAlt, initials, children, guest }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isBlown, setIsBlown] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const header = stage?.closest("header");
    const canvas = canvasRef.current;
    if (!stage || !header || !canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mask = new window.Image();
    mask.src = `${ART}/topeng.webp`;
    const opened = new MutationObserver(() => {
      if (!header.hasAttribute("data-terbuka")) return;
      opened.disconnect();
      const photo = header.querySelector<HTMLImageElement>(".gerbang-foto img");
      if (photo && blowAway(canvas, photo, mask)) setIsBlown(true);
    });
    opened.observe(header, { attributeFilter: ["data-terbuka"] });
    return () => opened.disconnect();
  }, []);

  return (
    <>
      <div
        ref={stageRef}
        aria-hidden="true"
        className="gerbang pointer-events-none absolute inset-0 overflow-clip"
      >
        <div className="gerbang-langit" />
        <div className="gerbang-lantai" />
        <div className="gerbang-deret">
          {ARCHES.map((place) => (
            <span
              key={place}
              className="gerbang-gapura"
              style={{ left: `calc(50% + var(--gapura) * ${place - 0.5})` }}
            />
          ))}
        </div>
        {["kiri", "kanan"].map((side) => (
          <div key={side} className={`gerbang-sisi gerbang-${side}`}>
            <img src={`${ART}/tirai.webp`} alt="" className="gerbang-tirai" />
            <div className="gerbang-gantung">
              <img src={`${ART}/lentera-gantung.webp`} alt="" />
            </div>
          </div>
        ))}
        {["kiri", "kanan"].map((side) => (
          <div key={side} className={`gerbang-dekat gerbang-${side}`}>
            <img src={`${ART}/lentera-lantai.webp`} alt="" />
          </div>
        ))}
        <GoldDust />
      </div>
      <div className="gerbang-isi">
        <div className="gerbang-judul">{children}</div>
        <div className="gerbang-bingkai sampul-masuk">
          <div
            className={`gerbang-foto ${isBlown ? "invisible" : ""} ${
              photoUrl ? "" : "gerbang-inisial"
            }`}
          >
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt={photoAlt}
                fill
                preload
                sizes="(max-width: 640px) 75vw, 360px"
                className="object-cover object-[50%_25%]"
              />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>
          <img
            src={`${ART}/bingkai.webp`}
            alt=""
            width={620}
            height={747}
            className="relative h-full w-auto max-w-none"
          />
        </div>
      </div>
      {guest}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 size-full"
      />
    </>
  );
}
