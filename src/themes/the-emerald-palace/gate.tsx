"use client";
/* eslint-disable @next/next/no-img-element -- hiasan disusun berlapis */

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ART, GoldDust } from "./ornaments";
import { createGateMotion, type GateSize } from "./gate-motion";
import { blowAway } from "./photo-dust";
import { loadTexture } from "./surface";

/** Gapura di layar lebar berjajar, berselang-seling dicerminkan. */
const PLACES = [-2, -1, 1, 2];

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
        <Plate name="sampul-taman" className="gerbang-taman" />
        <Plate name="sampul-dekat" className="gerbang-dekat">
          <GateCanvas />
        </Plate>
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
            width={560}
            height={675}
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

/** Satu lapis gambar sampul, diteruskan ke kiri dan kanan di layar lebar. */
function Plate({
  name,
  className,
  children,
}: {
  name: string;
  className: string;
  children?: ReactNode;
}) {
  return (
    <div className={`gerbang-lapis ${className}`}>
      <img
        src={`${ART}/${name}.webp`}
        alt=""
        fetchPriority="high"
        className="gerbang-gambar"
      />
      {PLACES.map((place) => (
        <img
          key={place}
          src={`${ART}/${name}.webp`}
          alt=""
          className="gerbang-gambar gerbang-samping"
          style={{
            left: `calc(50% + var(--gapura) * ${place - 0.5})`,
            scale: place % 2 ? "-1 1" : undefined,
          }}
        />
      ))}
      {children}
    </div>
  );
}

/** Menggantikan gambar gapuranya dengan gambar yang sama tetapi bergerak. */
function GateCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const header = canvas?.closest("header");
    const image = canvas?.parentElement?.querySelector("img");
    if (!canvas || !header || !image) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {};
    let resize: ((size: GateSize) => void) | null = null;
    let isCancelled = false;

    const measure = (): GateSize => {
      const scale = Math.min(devicePixelRatio, 2);
      return {
        width: Math.max(1, Math.round(canvas.clientWidth * scale)),
        height: Math.max(1, Math.round(canvas.clientHeight * scale)),
        tiles: canvas.clientWidth / image.clientWidth,
      };
    };
    const begin = async () => {
      const images = await Promise.all([
        loadTexture(image.src),
        loadTexture(`${ART}/peta-gapura.webp`),
      ]).then(
        ([view, map]) => ({ view, map }),
        () => null,
      );
      if (isCancelled || !images) return;
      if (!("transferControlToOffscreen" in canvas)) {
        const motion = createGateMotion(canvas, images, measure());
        if (!motion) return;
        motion.play();
        resize = motion.resize;
        stop = motion.stop;
        setIsShown(true);
        return;
      }
      const worker = new Worker(new URL("./gate-worker.ts", import.meta.url));
      stop = () => worker.terminate();
      resize = (size) => worker.postMessage({ size });
      worker.onmessage = ({ data }) => setIsShown(data);
      const surface = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: surface, images, size: measure() }, [
        surface,
        images.view,
        images.map,
      ]);
    };
    // Setelah halaman selesai dimuat, supaya sampulnya cepat tampil.
    const timer = setTimeout(begin, 600);
    const resized = new ResizeObserver(() => resize?.(measure()));
    resized.observe(canvas);

    // Sampul yang sudah hilang tidak perlu digambar lagi.
    const finish = (event: TransitionEvent) => {
      if (event.target === header && event.propertyName === "opacity") end();
    };
    const end = () => {
      isCancelled = true;
      clearTimeout(timer);
      resized.disconnect();
      header.removeEventListener("transitionend", finish);
      stop();
    };
    header.addEventListener("transitionend", finish);
    return end;
  }, []);

  return (
    <canvas
      ref={ref}
      width={1}
      height={1}
      data-hidup={isShown ? "" : undefined}
      className={`gerbang-kanvas ${isShown ? "" : "invisible"}`}
    />
  );
}
