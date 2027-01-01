"use client";
/* eslint-disable @next/next/no-img-element -- gambar disusun berlapis dan berbeda
   untuk layar sempit, jadi memakai <picture> biasa */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ClosedCurtains } from "./envelope";
import { ART, Roses } from "./ornaments";

/** Kalau jaringan lambat, tirai tetap terbuka setelah selama ini. */
const MAX_WAIT_MS = 5000;

/** Titik jatuh, jeda, dan lama jatuhnya kelopak. */
const PETALS = [
  { left: 12, delay: 4600, fall: 8200 },
  { left: 30, delay: 7000, fall: 9000 },
  { left: 47, delay: 5600, fall: 8600 },
  { left: 66, delay: 8200, fall: 9400 },
  { left: 84, delay: 5100, fall: 8000 },
];

/** Aula dengan pemandangan rumah besar di balik tirai. */
export function HallScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Sampul didahulukan: gambar aula baru diunduh setelah halaman dimuat.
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
      className="aula relative isolate overflow-clip bg-romansa-krem"
    >
      {isLoading && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="aula-rumah">
            <picture>
              <source
                media="(max-aspect-ratio: 3/4)"
                srcSet={`${ART}/rumah-tegak.webp`}
              />
              <img
                src={`${ART}/rumah-lebar.webp`}
                alt=""
                fetchPriority="low"
                className="size-full"
              />
            </picture>
            <span className="aula-air" />
          </div>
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
          <img
            src={`${ART}/tirai.webp`}
            alt=""
            fetchPriority="low"
            className="aula-tirai left-0"
          />
          <img
            src={`${ART}/tirai.webp`}
            alt=""
            fetchPriority="low"
            className="aula-tirai right-0 -scale-x-100"
          />
          <Roses
            startMs={4500}
            className="-top-4 -left-8 w-36 md:-top-8 md:-left-10 md:w-64"
          />
          <Roses
            startMs={4700}
            className="bottom-8 -left-8 w-40 md:bottom-4 md:-left-6 md:w-72"
          />
          <Roses
            startMs={4900}
            className="-right-8 bottom-8 w-44 -scale-x-100 md:-right-6 md:bottom-4 md:w-80"
          />
          {PETALS.map(({ left, delay, fall }) => (
            <span
              key={left}
              className="aula-kelopak"
              style={
                {
                  left: `${left}%`,
                  "--tunda": `${delay}ms`,
                  "--lama": `${fall}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      <div className="aula-teks">{children}</div>
      <div aria-hidden="true" className="pointer-events-none">
        <ClosedCurtains />
      </div>
    </section>
  );
}
