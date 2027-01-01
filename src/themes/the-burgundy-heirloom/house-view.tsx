"use client";

import { useEffect, useRef, useState } from "react";
import { createLiveView } from "./live-view";
import { ART } from "./ornaments";

/** Sama dengan batas di theme.css. */
const NARROW = "(max-aspect-ratio: 3/4)";
/** Kartu dari amplop sudah menutup layar penuh. */
const START_MS = 3450;
const RAMP_MS = 3500;

/** Benar setelah halaman selesai dimuat, supaya sampul didahulukan. */
export function useAfterLoad(): boolean {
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

/** Gambar rumah. Di kartu amplop dan di aula letaknya sama persis. */
export function HouseView({ live }: { live?: boolean }) {
  const isLoaded = useAfterLoad();
  return (
    <div className="aula-rumah">
      {isLoaded && (
        <>
          <picture>
            <source media={NARROW} srcSet={`${ART}/rumah-tegak.webp`} />
            <img
              src={`${ART}/rumah-lebar.webp`}
              alt=""
              fetchPriority="low"
              className="size-full"
            />
          </picture>
          {live && <LiveCanvas />}
        </>
      )}
    </div>
  );
}

function loadImage(name: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `${ART}/${name}.webp`;
  return image.decode().then(() => image);
}

/** Kanvas di atas gambar rumah. Kalau gagal, gambarnya tetap terlihat. */
function LiveCanvas() {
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
    let view: ReturnType<typeof createLiveView> = null;
    let isCancelled = false;
    let isVisible = true;
    let isStarted = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const images = Promise.all([
      loadImage(`rumah-${kind}`),
      loadImage(`peta-${kind}`),
      loadImage(`topeng-${kind}`),
      loadImage(`langit-${kind}`),
    ]);

    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (!isStarted) return;
      if (isVisible) view?.play(RAMP_MS);
      else view?.pause();
    });
    visibility.observe(canvas);

    // Disiapkan setelah undangan dibuka, supaya sampul tidak ikut berat.
    const begin = () => {
      if (!main.hasAttribute("data-dibuka") || timer) return;
      opened.disconnect();
      timer = setTimeout(async () => {
        const [house, map, mask, sky] = await images.catch(() => []);
        if (isCancelled || !house) return;
        view = createLiveView(canvas, kind, { view: house, map, mask, sky });
        if (!view) return;
        // Gambar pertama sama persis dengan gambar diamnya.
        view.draw(0, 0);
        setIsShown(true);
        isStarted = true;
        if (isVisible) view.play(RAMP_MS);
      }, START_MS);
    };
    const opened = new MutationObserver(begin);
    opened.observe(main, { attributeFilter: ["data-dibuka"] });
    begin();

    const onLost = () => setIsShown(false);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
      opened.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      view?.destroy();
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
