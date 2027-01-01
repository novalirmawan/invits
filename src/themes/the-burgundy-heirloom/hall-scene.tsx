"use client";
/* eslint-disable @next/next/no-img-element -- hiasan disusun berlapis */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HouseView, useAfterLoad } from "./house-view";
import { ART, Roses, ScrollArrows } from "./ornaments";

/** Kalau jaringan lambat, hiasannya tetap masuk setelah selama ini. */
const MAX_WAIT_MS = 5000;

/**
 * Rumah besar yang dibingkai pilar, tirai, lampu, dan mawar. Gambar rumahnya
 * sudah terlihat dari kartu di amplop, jadi yang masuk hanya hiasannya.
 */
export function HallScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null);
  const isLoading = useAfterLoad();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const images = [...(sceneRef.current?.querySelectorAll("img") ?? [])];
    const timer = setTimeout(() => setIsReady(true), MAX_WAIT_MS);
    Promise.allSettled(images.map((image) => image.decode())).then(() =>
      setIsReady(true),
    );
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <section
      ref={sceneRef}
      data-siap={isReady || undefined}
      className="aula relative isolate overflow-clip bg-romansa-krem"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <HouseView live />
        {isLoading && (
          <>
            <div className="aula-pilar" />
            <img
              src={`${ART}/pilar-sisi.webp`}
              alt=""
              fetchPriority="low"
              className="aula-sisi left-0"
            />
            <img
              src={`${ART}/pilar-sisi.webp`}
              alt=""
              fetchPriority="low"
              className="aula-sisi right-0 -scale-x-100"
            />
            <div className="aula-lantai" />
            <div className="aula-lampu">
              <span className="aula-pendar" />
              <img
                src={`${ART}/lampu.webp`}
                alt=""
                fetchPriority="low"
                className="relative w-full"
              />
            </div>
            <div className="aula-tirai left-0">
              <img src={`${ART}/tirai.webp`} alt="" fetchPriority="low" />
            </div>
            <div className="aula-tirai right-0 -scale-x-100">
              <img src={`${ART}/tirai.webp`} alt="" fetchPriority="low" />
            </div>
            <Roses
              startMs={4100}
              className="-top-1 -left-2 w-36 md:-top-4 md:-left-4 md:w-64"
            />
            <Roses
              startMs={4300}
              className="bottom-9 -left-2 w-44 -scale-y-100 md:bottom-2 md:-left-4 md:w-80"
            />
            <Roses
              startMs={4500}
              className="-right-2 bottom-9 w-44 -scale-100 md:-right-4 md:bottom-2 md:w-80"
            />
          </>
        )}
      </div>
      <div className="aula-teks">{children}</div>
      <ScrollArrows startMs={5300} />
    </section>
  );
}
