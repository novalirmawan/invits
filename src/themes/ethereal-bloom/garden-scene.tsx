"use client";
/* eslint-disable @next/next/no-img-element -- adegan disusun berlapis */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ART, Birds, delay, Flowers } from "./ornaments";
import type { Scene, SceneSize } from "./scene-engine";
import type { SceneMessage } from "./scene-worker";

/** Benar sesaat setelah halaman selesai dimuat, supaya sampul didahulukan. */
function useAfterLoad(): boolean {
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    const start = () => setIsLoaded(true);
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(start, 700);
    };
    let timer = setTimeout(start, 4000);
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", wait);
    };
  }, []);
  return isLoaded;
}

/** Taman di balik sayap kupu-kupu, lalu tempat tulisan pembuka. */
export function GardenScene({ children }: { children: ReactNode }) {
  const isLoaded = useAfterLoad();
  return (
    <section className="kebun relative isolate overflow-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {isLoaded && (
          <>
            {/* Cadangan kalau HP tidak mendukung kanvasnya. */}
            <div className="kebun-cadangan">
              <picture>
                <source
                  media="(max-aspect-ratio: 3/5)"
                  srcSet={`${ART}/taman.webp`}
                />
                <img src={`${ART}/taman-lebar.webp`} alt="" />
              </picture>
              <img src={`${ART}/tirai.webp`} alt="" className="kebun-tirai" />
              <img
                src={`${ART}/tirai.webp`}
                alt=""
                className="kebun-tirai kebun-tirai-kanan"
              />
              <img src={`${ART}/kupu.webp`} alt="" className="kebun-kupu" />
            </div>
            <SceneCanvas />
            <Birds />
            <div className="kebun-terang" />
            <div className="kebun-gapura">
              <img
                src={`${ART}/gapura.webp`}
                alt=""
                className="size-full max-w-none"
              />
            </div>
            <Flowers
              name="bunga-kiri-atas"
              className="mekar mekar-kiri-atas"
              startMs={5900}
            />
            <Flowers
              name="bunga-kanan-atas"
              className="mekar mekar-kanan-atas"
              startMs={6100}
            />
            <Flowers
              name="bunga-kanan-bawah"
              className="mekar mekar-kiri-belakang"
              startMs={6000}
            />
            <Flowers
              name="bunga-kiri-bawah"
              className="mekar mekar-kanan-belakang"
              startMs={6200}
            />
            <Flowers
              name="bunga-kiri-bawah"
              className="mekar mekar-kiri-bawah"
              startMs={6300}
            />
            <Flowers
              name="bunga-kanan-bawah"
              className="mekar mekar-kanan-bawah"
              startMs={6500}
            />
            <div className="kebun-kabut" />
          </>
        )}
      </div>
      <div className="kebun-teks">
        <div>{children}</div>
      </div>
      <svg
        viewBox="0 0 24 14"
        aria-hidden="true"
        className="kebun-panah kebun-masuk"
        style={delay(8800)}
      >
        <path d="M3 3L12 11L21 3" />
      </svg>
    </section>
  );
}

type Player = {
  open: (elapsed: number) => void;
  resize: (size: SceneSize) => void;
  setVisible: (isVisible: boolean) => void;
  destroy: () => void;
};

function playInWorker(
  canvas: HTMLCanvasElement,
  base: string,
  size: SceneSize,
): Promise<Player | null> {
  const worker = new Worker(new URL("./scene-worker.ts", import.meta.url));
  const send = (message: SceneMessage, transfer: Transferable[] = []) =>
    worker.postMessage(message, transfer);
  const surface = canvas.transferControlToOffscreen();
  send({ type: "siap", canvas: surface, base, size }, [surface]);
  const player: Player = {
    open: (elapsed) => send({ type: "buka", elapsed }),
    resize: (next) => send({ type: "ukuran", size: next }),
    setVisible: (isVisible) => send({ type: "tampak", isVisible }),
    destroy: () => worker.terminate(),
  };
  return new Promise((resolve) => {
    const fail = () => {
      worker.terminate();
      resolve(null);
    };
    worker.onerror = fail;
    worker.onmessage = ({ data }) => (data ? resolve(player) : fail());
  });
}

async function playHere(
  canvas: HTMLCanvasElement,
  base: string,
  size: SceneSize,
): Promise<Player | null> {
  const { createScene } = await import("./scene-engine");
  const scene: Scene | null = await createScene(canvas, base, size).catch(
    () => null,
  );
  return (
    scene && {
      ...scene,
      setVisible: (isVisible) => (isVisible ? scene.play() : scene.pause()),
    }
  );
}

function SceneCanvas() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const main = box?.closest("main");
    if (!box || !main) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Kanvas dibuat di sini karena hanya bisa diserahkan ke worker satu kali.
    const canvas = document.createElement("canvas");
    box.append(canvas);

    let player: Player | null = null;
    let openedAt = 0;
    let isCancelled = false;
    const measure = (): SceneSize => ({
      width: box.clientWidth,
      height: box.clientHeight,
      view:
        main.parentElement?.querySelector("header")?.clientHeight ||
        innerHeight,
      ratio: Math.min(devicePixelRatio, 2),
    });

    const begin = () => {
      if (!main.hasAttribute("data-dibuka")) return;
      opened.disconnect();
      openedAt ||= performance.now();
      player?.open((performance.now() - openedAt) / 1000);
    };
    const opened = new MutationObserver(begin);
    opened.observe(main, { attributeFilter: ["data-dibuka"] });
    begin();

    const play =
      "transferControlToOffscreen" in canvas ? playInWorker : playHere;
    play(canvas, new URL(ART, location.href).href, measure()).then((ready) => {
      if (isCancelled) ready?.destroy();
      else if (ready) {
        player = ready;
        player.resize(measure());
        setIsShown(true);
        begin();
      }
    });

    const resized = new ResizeObserver(() => player?.resize(measure()));
    resized.observe(box);
    const seen = new IntersectionObserver(([entry]) =>
      player?.setVisible(entry.isIntersecting),
    );
    seen.observe(box);
    return () => {
      isCancelled = true;
      opened.disconnect();
      resized.disconnect();
      seen.disconnect();
      player?.destroy();
      canvas.remove();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      data-hidup={isShown || undefined}
      className={`absolute inset-0 *:absolute *:size-full ${isShown ? "" : "invisible"}`}
    />
  );
}
