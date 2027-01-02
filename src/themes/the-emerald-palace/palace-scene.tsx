"use client";
/* eslint-disable @next/next/no-img-element -- hiasan disusun berlapis */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ART, Fronds, GoldDust, Lilies } from "./ornaments";
import { createPalaceWater, PALM_RATIO, VIEWS } from "./palace-water";

/** Sama dengan batas di theme.css. */
const NARROW = "(max-aspect-ratio: 3/4)";
/** Air mancur naik saat kamera hampir sampai di atas kolam. */
const FOUNTAIN_MS = 3900;

/** Benar setelah halaman selesai dimuat, supaya sampul didahulukan. */
function useAfterLoad(): boolean {
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    const start = () => setIsLoaded(true);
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
  return isLoaded;
}

/**
 * Istana dan kolamnya. Pemandangan ini sudah terlihat di balik gapura pada
 * sampul, jadi saat kamera masuk tidak ada gambar yang berganti.
 */
export function PalaceScene({ children }: { children: ReactNode }) {
  const isLoaded = useAfterLoad();
  return (
    <section className="istana relative isolate overflow-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="istana-kamera">
          <div className="istana-gambar">
            {/* Paling dulu, supaya diunduh dengan prioritas tinggi. */}
            <Palace className="size-full" isMain />
            <Palace className="istana-cermin right-full" />
            <Palace className="istana-cermin left-full" />
            {isLoaded && (
              <>
                <Palm />
                <Palm isRight />
                <WaterCanvas />
              </>
            )}
          </div>
        </div>
        <div className="istana-teduh" />
        {isLoaded && (
          <>
            <GoldDust count={14} />
            <Fronds
              startMs={3900}
              className="-top-2 -left-3 w-[36%] max-w-72"
            />
            <Fronds
              startMs={4000}
              className="-top-2 -right-3 w-[36%] max-w-72 -scale-x-100"
            />
            <Lilies startMs={4200} className="istana-bunga -left-1" />
            <Lilies
              startMs={4400}
              className="istana-bunga -right-1 -scale-x-100"
            />
          </>
        )}
      </div>
      <div className="istana-teks">{children}</div>
      <svg
        viewBox="0 0 24 14"
        aria-hidden="true"
        className="istana-panah istana-masuk"
        style={{ "--tunda": "5900ms" } as CSSProperties}
      >
        <path d="M3 3L12 11L21 3" />
      </svg>
    </section>
  );
}

function Palace({
  className,
  isMain = false,
}: {
  className: string;
  isMain?: boolean;
}) {
  return (
    <picture>
      <source media={NARROW} srcSet={`${ART}/istana-tegak.webp`} />
      <img
        src={`${ART}/istana-lebar.webp`}
        alt=""
        fetchPriority={isMain ? "high" : undefined}
        className={`max-w-none ${className}`}
      />
    </picture>
  );
}

/** Pohon diam di tempat yang sama dengan pohon di kanvas. */
function Palm({ isRight = false }: { isRight?: boolean }) {
  const place = (kind: keyof typeof VIEWS) => {
    const { size, palm } = VIEWS[kind];
    const width = (palm[2] * PALM_RATIO * size[1]) / size[0];
    return {
      [`--kiri-${kind}`]: `${(palm[0] - width / 2) * 100}%`,
      [`--atas-${kind}`]: `${(palm[1] - palm[2]) * 100}%`,
      [`--tinggi-${kind}`]: `${palm[2] * 100}%`,
    };
  };
  return (
    <img
      src={`${ART}/palem.webp`}
      alt=""
      fetchPriority="low"
      className={`istana-palem ${isRight ? "istana-palem-kanan" : ""}`}
      style={{ ...place("tegak"), ...place("lebar") } as CSSProperties}
    />
  );
}

function loadImage(name: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `${ART}/${name}.webp`;
  return image.decode().then(() => image);
}

/** Kanvas di atas gambar istana. Kalau gagal, gambarnya tetap terlihat. */
function WaterCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [isNarrow, setIsNarrow] = useState<boolean | null>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const query = matchMedia(NARROW);
    const update = () => setIsNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const main = canvas?.closest("main");
    if (!canvas || !main || isNarrow === null) return;
    const kind = isNarrow ? "tegak" : "lebar";
    let water: ReturnType<typeof createPalaceWater> = null;
    let isCancelled = false;
    let isVisible = true;
    let hasBegun = false;
    const images = Promise.all([
      loadImage(`istana-${kind}`),
      loadImage(`langit-${kind}`),
      loadImage("palem"),
    ]);

    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) water?.play(FOUNTAIN_MS);
      else water?.pause();
    });
    visibility.observe(canvas);

    // Disiapkan saat undangan dibuka, supaya sampul tidak ikut berat.
    const begin = async () => {
      if (!main.hasAttribute("data-dibuka") || hasBegun) return;
      hasBegun = true;
      opened.disconnect();
      const [view, sky, palmTree] = await images.catch(() => []);
      if (isCancelled || !view) return;
      water = createPalaceWater(canvas, kind, { view, sky, palmTree });
      if (!water) return;
      water.draw(0, 0, 0);
      setIsShown(true);
      if (isVisible) water.play(FOUNTAIN_MS);
    };
    const opened = new MutationObserver(begin);
    opened.observe(main, { attributeFilter: ["data-dibuka"] });
    begin();

    const onLost = () => setIsShown(false);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      isCancelled = true;
      opened.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      water?.destroy();
    };
  }, [isNarrow]);

  return (
    <canvas
      // Kanvas baru untuk bentuk layar yang berbeda.
      key={String(isNarrow)}
      ref={ref}
      width={1}
      height={1}
      className={`absolute inset-0 size-full ${isShown ? "" : "invisible"}`}
    />
  );
}
