"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FilmRibbon } from "./film-ribbon";
import {
  Blossoms,
  Dust,
  Machine,
  OldFilm,
  Reel,
  ScrollArrow,
} from "./ornaments";

/** Kalau jaringan lambat, tulisannya tetap masuk setelah selama ini. */
const MAX_WAIT_MS = 4000;
/** Saat foto di sampul sudah memenuhi layar dan filmnya mulai diputar. */
const START_MS = 1900;

type Props = {
  photos: string[];
  /** Kata pembuka dan nama */
  children: ReactNode;
  /** Tanggal di bawah pita foto */
  date: ReactNode;
  /** Gambar diam tanpa tulisan, untuk foto kecil di sampul */
  isPrint?: boolean;
};

/**
 * Bagian pembuka: kertas tua dengan proyektor dan pita film berisi foto.
 * Di sampul, adegan yang sama tampil sebagai foto kecil yang dicopot lalu
 * membesar sampai memenuhi layar. Setelah itu filmnya mulai diputar.
 */
export function CinemaScene({
  photos,
  children,
  date,
  isPrint = false,
}: Props) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Hiasannya diunduh setelah sampul selesai tampil.
  useEffect(() => {
    const start = () => setIsLoading(true);
    const timer = setTimeout(
      start,
      document.readyState === "complete" ? 0 : 3000,
    );
    window.addEventListener("load", start);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    const images = [...(sceneRef.current?.querySelectorAll("img") ?? [])];
    const timer = setTimeout(() => setIsReady(true), MAX_WAIT_MS);
    Promise.allSettled(images.map((image) => image.decode())).then(() =>
      setIsReady(true),
    );
    return () => clearTimeout(timer);
  }, [isLoading]);

  const film = { startMs: START_MS, isStill: isPrint };
  return (
    <div
      ref={sceneRef}
      data-siap={isReady || undefined}
      data-muat={isLoading || undefined}
      aria-hidden={isPrint || undefined}
      className="bioskop relative isolate flex flex-col overflow-clip"
    >
      {isLoading && (
        <div aria-hidden="true" className="pointer-events-none">
          <FilmRibbon
            className="bioskop-film-atas"
            wave={0.3}
            cycles={0.7}
            speed={-0.3}
            {...film}
          />
          <Blossoms className="bioskop-bunga -top-3 -left-4 w-36 md:-top-5 md:-left-6 md:w-72" />
        </div>
      )}
      <div className={`bioskop-teks ${isPrint ? "invisible" : ""}`}>
        {children}
      </div>
      <div className="bioskop-film-foto">
        {isLoading && (
          <FilmRibbon
            className="absolute inset-0 size-full"
            photos={photos}
            {...film}
          />
        )}
      </div>
      <div className="bioskop-bawah">
        {isLoading && (
          <div aria-hidden="true" className="pointer-events-none">
            <FilmRibbon
              className="bioskop-film-bawah"
              wave={0.3}
              cycles={0.7}
              speed={0.3}
              {...film}
            />
            <FilmRibbon
              className="bioskop-film-dasar"
              wave={0.3}
              cycles={0.6}
              speed={-0.25}
              {...film}
            />
            <div className="bioskop-rol">
              <Reel className="size-full" />
            </div>
            {!isPrint && <div className="bioskop-sorot" />}
            <div className="bioskop-proyektor">
              <Machine art="proyektor" className="relative h-full" />
            </div>
            {!isPrint && (
              <div className="bioskop-debu">
                <Dust count={10} />
              </div>
            )}
            <Blossoms className="bioskop-bunga -right-4 bottom-3 z-2 w-36 -scale-100 md:-right-6 md:-bottom-4 md:w-72" />
          </div>
        )}
        <div className={`bioskop-tanggal ${isPrint ? "invisible" : ""}`}>
          {date}
        </div>
      </div>
      {!isPrint && (
        <>
          <OldFilm />
          <ScrollArrow startMs={4400} />
        </>
      )}
    </div>
  );
}
