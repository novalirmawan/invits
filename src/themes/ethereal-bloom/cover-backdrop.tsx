"use client";

import { useEffect, useRef, useState } from "react";
import { ART, Flowers } from "./ornaments";

const CORNERS = ["kanan-atas", "kiri-bawah", "kiri-atas", "kanan-bawah"];

/** Sayap kupu-kupu dari dekat, dengan bunga yang masuk dari tiap sudut. */
export function CoverBackdrop() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  // Menunggu gambarnya siap. Kalau tidak, di internet yang lambat gerakannya
  // sudah selesai sebelum bunganya tampak.
  useEffect(() => {
    const start = () => setIsReady(true);
    const timer = setTimeout(start, 6000);
    const images = boxRef.current?.querySelectorAll(".kuncup-bunga img") ?? [];
    Promise.allSettled(
      Array.from(images, (image) => (image as HTMLImageElement).decode()),
    ).then(start);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      data-siap={isReady || undefined}
      className="kuncup-latar pointer-events-none absolute overflow-clip"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- harus sama persis dengan kanvas di baliknya */}
      <img
        src={`${ART}/sayap.webp`}
        alt=""
        fetchPriority="high"
        className="kuncup-sayap"
      />
      <div className="kuncup-cahaya" />
      {CORNERS.map((corner, index) => (
        <Flowers
          key={corner}
          name={`sampul-${corner}`}
          className={`kuncup-bunga kuncup-${corner}`}
          startMs={index * 180}
          isFirst
        />
      ))}
    </div>
  );
}
