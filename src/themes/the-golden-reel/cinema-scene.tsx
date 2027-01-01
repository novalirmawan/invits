"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FilmRibbon } from "./film-ribbon";
import { Blossoms, Dust, Machine, ScrollArrow } from "./ornaments";

/** Kalau jaringan lambat, hiasannya tetap masuk setelah selama ini. */
const MAX_WAIT_MS = 4000;

type Props = {
  photos: string[];
  /** Kata pembuka dan nama */
  children: ReactNode;
  /** Tanggal di dalam cahaya proyektor */
  date: ReactNode;
};

/**
 * Ruang gelap yang diterangi proyektor. Lampunya berkedip lalu menyala, pita
 * film berisi foto meluncur masuk, kemudian tulisannya muncul.
 * Urutan waktunya ada di theme.css.
 */
export function CinemaScene({ photos, children, date }: Props) {
  const sceneRef = useRef<HTMLElement>(null);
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

  return (
    <section
      ref={sceneRef}
      data-siap={isReady || undefined}
      className="bioskop relative isolate flex flex-col overflow-clip"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="bioskop-gelap" />
      </div>
      {isLoading && (
        <div aria-hidden="true" className="pointer-events-none">
          <FilmRibbon
            className="bioskop-film-atas"
            wave={0.3}
            cycles={0.7}
            speed={-0.3}
            startMs={2900}
            enterMs={1300}
          />
          <Blossoms
            startMs={3100}
            className="bioskop-bunga -top-3 -left-4 w-36 md:-top-5 md:-left-6 md:w-72"
          />
        </div>
      )}
      <div className="bioskop-teks">{children}</div>
      <div className="bioskop-film-foto">
        {isLoading && (
          <FilmRibbon
            className="absolute inset-0 size-full"
            photos={photos}
            startMs={2700}
            enterMs={1700}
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
              startMs={3000}
              enterMs={1300}
            />
            <div className="bioskop-sorot" />
            <div className="bioskop-proyektor">
              <Machine art="proyektor" className="relative h-full" />
            </div>
            <div className="bioskop-debu">
              <Dust count={10} />
            </div>
            <Blossoms
              startMs={3300}
              className="bioskop-bunga -right-4 bottom-6 z-2 w-36 -scale-100 md:-right-6 md:-bottom-4 md:w-72"
            />
          </div>
        )}
        <div className="bioskop-tanggal">{date}</div>
      </div>
      <ScrollArrow startMs={5300} />
    </section>
  );
}
