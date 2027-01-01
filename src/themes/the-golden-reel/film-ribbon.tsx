"use client";

import { useEffect, useRef } from "react";

type Props = {
  className: string;
  /** Alamat foto di dalam bingkai. Kosong berarti film polos. */
  photos?: string[];
  /** Jeda sebelum pita meluncur masuk, dihitung sejak undangan dibuka */
  startMs?: number;
  /** Lama meluncur masuk. Nol berarti sudah ada sejak awal. */
  enterMs?: number;
  /** Tinggi gelombang, sebagai bagian dari tinggi kotak */
  wave?: number;
  /** Banyaknya gelombang di lebar layar HP */
  cycles?: number;
  /** Laju film, dalam bagian tinggi pita per detik. Minus berarti ke kanan. */
  speed?: number;
};

const FILM = "#2c180c";

/** Satu gulungan film datar. Gelombangnya dibuat saat digambar ke layar. */
function drawFilm(height: number, photos: HTMLImageElement[]) {
  const edge = Math.round(height * 0.15);
  const cell = Math.round(height * 1.16);
  const count = Math.max(photos.length, 1);
  const film = document.createElement("canvas");
  film.width = cell * count;
  film.height = height;
  const pen = film.getContext("2d");
  if (!pen) return film;

  pen.fillStyle = FILM;
  pen.fillRect(0, 0, film.width, height);
  const gap = Math.max(2, Math.round(height * 0.025));
  const frameHeight = height - 2 * edge;
  for (let index = 0; index < count; index += 1) {
    const left = index * cell + gap;
    const width = cell - 2 * gap;
    pen.save();
    pen.beginPath();
    pen.roundRect(left, edge, width, frameHeight, height * 0.03);
    pen.clip();
    const photo = photos[index];
    if (photo) {
      const scale = Math.max(
        width / photo.naturalWidth,
        frameHeight / photo.naturalHeight,
      );
      const w = photo.naturalWidth * scale;
      const h = photo.naturalHeight * scale;
      // Sedikit di atas tengah, karena wajah biasanya di sana.
      pen.drawImage(
        photo,
        left + (width - w) / 2,
        edge + (frameHeight - h) * 0.35,
        w,
        h,
      );
      // Warna foto lama: cokelat, dan bagian putihnya ikut menguning.
      pen.globalCompositeOperation = "color";
      pen.fillStyle = "rgb(168 112 56 / 0.65)";
      pen.fillRect(left, edge, width, frameHeight);
      pen.globalCompositeOperation = "multiply";
      pen.fillStyle = "#f2d6aa";
      pen.fillRect(left, edge, width, frameHeight);
    } else {
      pen.clearRect(left, edge, width, frameHeight);
      pen.fillStyle = "rgb(150 92 42 / 0.5)";
      pen.fillRect(left, edge, width, frameHeight);
    }
    pen.restore();
  }

  // Lubang di kedua tepi, tembus pandang.
  pen.globalCompositeOperation = "destination-out";
  const holes = 7 * count;
  const step = film.width / holes;
  for (let index = 0; index < holes; index += 1) {
    const x = (index + 0.5) * step - step * 0.27;
    for (const y of [edge * 0.24, height - edge * 0.76]) {
      pen.beginPath();
      pen.roundRect(x, y, step * 0.54, edge * 0.52, edge * 0.12);
      pen.fill();
    }
  }
  return film;
}

function loadPhoto(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

/** Pita film bergelombang yang terus berjalan. */
export function FilmRibbon({
  className,
  photos,
  startMs = 0,
  enterMs = 0,
  wave = 0.14,
  cycles = 0.9,
  speed = 0.12,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const key = photos?.join(" ") ?? "";

  useEffect(() => {
    const canvas = canvasRef.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const main = canvas.closest("main");
    const scene = canvas.closest<HTMLElement>(".bioskop");
    const isOpened = () =>
      (!main || main.dataset.dibuka !== undefined) &&
      (!scene || scene.dataset.siap !== undefined);

    let film: HTMLCanvasElement | undefined;
    let loaded: HTMLImageElement[] = [];
    let isLoading = key !== "";
    let openedAt: number | undefined;
    let request = 0;
    let isVisible = false;
    let ratio = 1;

    function resize() {
      if (!canvas) return;
      // Layar lebar tidak perlu setajam HP.
      ratio = Math.min(devicePixelRatio, innerWidth < 768 ? 2 : 1.25);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      film = undefined;
      if (isReduced) draw(0, 1);
    }

    function draw(seconds: number, entered: number) {
      if (!canvas || !pen || isLoading) return;
      const { width, height } = canvas;
      if (width === 0 || height === 0) return;
      const swing = height * wave;
      const filmHeight = Math.round(height - 2 * swing);
      film ??= drawFilm(filmHeight, loaded);
      pen.clearRect(0, 0, width, height);
      const lead = Math.round(width * (1 - entered));
      const travel = seconds * speed * filmHeight;
      const turn = (Math.PI * 2 * cycles) / (390 * ratio);
      const phase = seconds * 0.35;
      const column = 2;
      for (let x = lead; x < width; x += column) {
        const source = x - lead + travel;
        const from = ((source % film.width) + film.width) % film.width;
        // Di sambungan, kolomnya digeser sedikit supaya tidak bolong.
        const left = Math.min(from, film.width - column);
        const y = swing + Math.sin(x * turn + 0.4 - phase) * swing;
        pen.drawImage(
          film,
          left,
          0,
          column,
          filmHeight,
          x,
          y,
          column,
          filmHeight,
        );
      }
      // Lekukannya terkena cahaya, jadi pitanya terlihat melengkung.
      const shade = pen.createLinearGradient(0, 0, width, 0);
      for (let stop = 0; stop <= 16; stop += 1) {
        const slope = Math.cos((stop / 16) * width * turn + 0.4 - phase);
        shade.addColorStop(
          stop / 16,
          slope > 0
            ? `rgb(255 222 160 / ${(slope * 0.24).toFixed(3)})`
            : `rgb(24 10 2 / ${(-slope * 0.4).toFixed(3)})`,
        );
      }
      pen.globalCompositeOperation = "source-atop";
      pen.fillStyle = shade;
      pen.fillRect(lead, 0, width, height);
      pen.globalCompositeOperation = "source-over";
    }

    function frame(now: number) {
      request = isVisible ? requestAnimationFrame(frame) : 0;
      if (openedAt === undefined) {
        if (!isOpened() || isLoading) return;
        openedAt = now;
      }
      const passed = now - openedAt - startMs;
      if (passed < 0) return;
      const progress = enterMs > 0 ? Math.min(1, passed / enterMs) : 1;
      draw(passed / 1000, 1 - (1 - progress) ** 3);
    }

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting && !isReduced;
      if (isVisible && !request) request = requestAnimationFrame(frame);
    });
    visibility.observe(canvas);

    let isGone = false;
    if (isLoading) {
      Promise.allSettled(key.split(" ").map(loadPhoto)).then((results) => {
        if (isGone) return;
        loaded = results.flatMap((result) =>
          result.status === "fulfilled" ? [result.value] : [],
        );
        isLoading = false;
        film = undefined;
        if (isReduced) draw(0, 1);
      });
    }
    return () => {
      isGone = true;
      cancelAnimationFrame(request);
      sizes.disconnect();
      visibility.disconnect();
    };
  }, [key, startMs, enterMs, wave, cycles, speed]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
