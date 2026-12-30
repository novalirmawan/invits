"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Butterfly } from "./butterfly";
import {
  ART,
  Branch,
  Carving,
  Cloud,
  delay,
  Flowers,
  Lantern,
} from "./ornaments";

/** Kalau jaringan lambat, gambar diam dipakai setelah menunggu selama ini. */
const MAX_WAIT_MS = 900;

/** Sampul muncul bertahap selama ini setelah halaman dimuat. */
const COVER_MS = 1000;

/** Titik jatuh, jeda, dan lama jatuhnya bunga kamboja. */
const FALLING = [
  { left: 6, delay: 2600, fall: 8000 },
  { left: 20, delay: 5200, fall: 10000 },
  { left: 35, delay: 3800, fall: 8000 },
  { left: 63, delay: 4600, fall: 10000 },
  { left: 79, delay: 3000, fall: 8000 },
  { left: 92, delay: 5800, fall: 10000 },
];

/**
 * Pembuka tema: berjalan di jembatan menuju rumah panggung.
 * Perjalanannya video pendek dari adegan 3D (scripts/ilustrasi-tradisional-
 * sunda). Sesudahnya tampil gambar diam yang lebih tajam, dan hiasannya
 * bergerak dengan CSS. Tanpa animasi, yang tampil langsung gambar diamnya.
 */
export function BridgeScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>();
  const [hasFailed, setHasFailed] = useState(false);
  const [phase, setPhase] = useState<"menunggu" | "video" | "gambar">(
    "menunggu",
  );
  const [isOpen, setIsOpen] = useState(false);

  // Sampul didahulukan: adegan baru diunduh setelah sampul selesai tampil.
  useEffect(() => {
    let timer = setTimeout(() => setIsLoading(true), 4000);
    const start = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setIsLoading(true), COVER_MS);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);

  // Videonya diunduh utuh dulu, supaya tidak tersendat di tengah jalan.
  useEffect(() => {
    if (!isLoading) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shape = matchMedia("(max-aspect-ratio: 1/1)").matches
      ? "tegak"
      : "lebar";
    const abort = new AbortController();
    let url: string | undefined;
    fetch(`${ART}/jalan-${shape}.mp4`, { signal: abort.signal })
      .then((response) => (response.ok ? response.blob() : Promise.reject()))
      .then((blob) => {
        url = URL.createObjectURL(blob);
        setVideoUrl(url);
      })
      .catch(() => {
        if (!abort.signal.aborted) setHasFailed(true);
      });
    return () => {
      abort.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [isLoading]);

  // Tombol "Buka Undangan" ada di OpeningGate, yang menandai <main>.
  useEffect(() => {
    const main = sceneRef.current?.closest("main");
    if (!main) return;
    const check = () => {
      if (!main.hasAttribute("data-dibuka")) return;
      setIsOpen(true);
      setIsLoading(true);
    };
    const observer = new MutationObserver(check);
    observer.observe(main, { attributeFilter: ["data-dibuka"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen || phase !== "menunggu") return;
    const showStill = () => setPhase("gambar");
    const timer = setTimeout(showStill, hasFailed ? 0 : MAX_WAIT_MS);
    // HP dalam mode hemat daya bisa menolak memutar video.
    if (videoUrl) videoRef.current?.play().catch(showStill);
    return () => clearTimeout(timer);
  }, [isOpen, phase, videoUrl, hasFailed]);

  return (
    <section
      ref={sceneRef}
      data-adegan={phase}
      className="sunda-adegan relative isolate flex flex-col items-center overflow-clip md:justify-end bg-sunda-gading"
    >
      {isLoading && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-clip"
        >
          <Backdrop name="awal" />
          <video
            ref={videoRef}
            src={videoUrl}
            muted
            playsInline
            preload="auto"
            onPlaying={() =>
              setPhase((now) => (now === "menunggu" ? "video" : now))
            }
            className="sunda-gambar"
          />
          <Backdrop name="akhir" className="sunda-akhir" />
          <Cloud className="top-[17%] left-[4%] w-20 md:top-[13%] md:left-[21%] md:w-44" />
          <Cloud
            order={2}
            className="top-[21%] right-[5%] w-16 -scale-x-100 md:top-[17%] md:right-[22%] md:w-36"
          />
          {FALLING.map((flower, index) => (
            <span
              key={index}
              className="sunda-jatuh"
              style={
                {
                  left: `${flower.left}%`,
                  "--lama": `${flower.fall}ms`,
                  ...delay(flower.delay),
                } as CSSProperties
              }
            />
          ))}
          <Branch className="top-[14%] -right-[4%] w-[34%] md:top-[12%] md:right-0 md:w-[24%]" />
          <Lantern
            order={1}
            className="top-[13%] left-[15%] w-7 md:top-[14%] md:left-[13%] md:w-14"
          />
          <Lantern
            order={2}
            className="top-[13%] right-[15%] w-7 md:top-[14%] md:right-[13%] md:w-14"
          />
          <Butterfly
            route="atap"
            color="biru"
            className="top-[30%] left-[22%] w-10 md:left-[30%] md:w-10"
          />
          <Butterfly
            route="dahan"
            color="putih"
            order={1}
            className="top-[24%] right-[16%] w-9 md:right-[20%] md:w-9"
          />
          <Butterfly
            route="pagar"
            order={2}
            className="right-[7%] bottom-[34%] w-10 md:right-[14%] md:w-11"
          />
          <Carving shape="atas" className="top-0 md:-top-[17vw]" />
          <Carving shape="bawah" className="bottom-0 md:-bottom-[10vw]" />
        </div>
      )}
      <div className="relative w-full max-w-xl px-8 text-center">
        <div aria-hidden="true" className="sunda-cahaya" />
        {children}
      </div>
      {isLoading && (
        <>
          <Flowers className="bottom-[10%] -left-[9%] w-[30%] md:bottom-[9%] md:-left-[3%] md:w-[19%]" />
          <Flowers
            order={2}
            className="-right-[9%] bottom-[10%] w-[30%] -scale-x-100 md:-right-[3%] md:bottom-[9%] md:w-[19%]"
          />
          <Butterfly
            route="hinggap"
            className="bottom-[19%] left-[11%] w-11 md:bottom-[27%] md:left-[8%] md:w-14"
          />
        </>
      )}
    </section>
  );
}

/** Gambar pertama atau terakhir dari perjalanan, sesuai bentuk layar. */
function Backdrop({
  name,
  className = "",
}: {
  name: "awal" | "akhir";
  className?: string;
}) {
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 1/1)"
        srcSet={`${ART}/${name}-tegak.webp`}
      />
      <img
        src={`${ART}/${name}-lebar.webp`}
        alt=""
        fetchPriority="low"
        className={`sunda-gambar ${className}`}
      />
    </picture>
  );
}
