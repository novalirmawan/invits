"use client";

import { useEffect, useRef, useState } from "react";
import { textLinkClass } from "@/components/form-styles";

const screens = {
  phone: { label: "HP", width: 390, height: 780 },
  desktop: { label: "Desktop", width: 1280, height: 800 },
};
type Screen = keyof typeof screens;

export function PreviewFrame({ url }: { url: string }) {
  const [screen, setScreen] = useState<Screen>("phone");
  const [availableWidth, setAvailableWidth] = useState(0);
  const outerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const { width, height } = screens[screen];
  const scale = Math.min(1, availableWidth / width);

  useEffect(() => {
    if (!outerRef.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setAvailableWidth(entry.contentRect.width),
    );
    observer.observe(outerRef.current);
    return () => observer.disconnect();
  }, []);

  // Bingkai dibuat di sini supaya hilang saat halaman ditinggalkan. Next.js
  // menyimpan halaman lama di latar, dan musik di dalam bingkai ikut berbunyi.
  // Bingkai baru juga selalu memuat isian terakhir.
  useEffect(() => {
    const frame = document.createElement("iframe");
    frame.src = url;
    frame.title = "Pratinjau undangan";
    frame.className = "size-full";
    frame.allow = "autoplay; clipboard-write";
    frameRef.current?.append(frame);
    return () => frame.remove();
  }, [url]);

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div
          role="group"
          aria-label="Ukuran layar"
          className="flex rounded-full border border-invits-tepi bg-white p-1"
        >
          {Object.entries(screens).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === screen}
              onClick={() => setScreen(key as Screen)}
              className="min-h-11 rounded-full px-5 font-medium text-invits-cokelat aria-pressed:bg-invits-cokelat aria-pressed:text-white"
            >
              {label}
            </button>
          ))}
        </div>
        <a href={url} className={textLinkClass}>
          Buka layar penuh
        </a>
      </div>
      <div ref={outerRef} className="mt-4">
        <div
          style={{ width: width * scale, height: height * scale }}
          className="mx-auto overflow-hidden rounded-2xl outline outline-invits-tepi"
        >
          <div
            ref={frameRef}
            style={{ width, height, transform: `scale(${scale})` }}
            className="origin-top-left"
          />
        </div>
      </div>
    </div>
  );
}
