"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { StoryItem } from "@/types/invitation";
import { Title } from "./sections";

const arrowClass =
  "efek-tekan flex size-12 items-center justify-center rounded-full border border-romansa-emas-muda text-romansa-emas-muda transition duration-300 hover:bg-romansa-emas-muda hover:text-romansa-malam active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-romansa-emas-muda disabled:opacity-35";

/** Album kenangan: satu cerita satu halaman, dibuka dengan menggeser. */
export function StoryAlbum({ items }: { items: StoryItem[] }) {
  const trackRef = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const isMultiple = items.length > 1;

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const middle = track.getBoundingClientRect().left + track.clientWidth / 2;
    const distances = [...track.children].map((page) => {
      const { left, width } = page.getBoundingClientRect();
      return Math.abs(left + width / 2 - middle);
    });
    setIndex(distances.indexOf(Math.min(...distances)));
  }

  function turnTo(next: number) {
    const track = trackRef.current;
    const page = track?.children[next];
    if (!track || !(page instanceof HTMLElement)) return;
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: page.offsetLeft + page.offsetWidth / 2 - track.clientWidth / 2,
      behavior: isReduced ? "auto" : "smooth",
    });
  }

  return (
    <>
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-6">
        <Title className="romansa-emas shrink-0">Kisah kami</Title>
        <span aria-hidden="true" className="h-px flex-1 bg-romansa-emas" />
        {isMultiple && (
          <p className="text-sm text-romansa-gading tabular-nums">
            <span className="sr-only">Cerita </span>
            {index + 1} / {items.length}
          </p>
        )}
      </div>
      <ol
        ref={trackRef}
        onScroll={handleScroll}
        // Bisa digeser dengan tombol panah di papan ketik.
        tabIndex={0}
        aria-label="Kisah kami"
        className="album relative flex snap-x snap-mandatory overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-romansa-emas-muda"
      >
        {items.map((item) => (
          <li
            key={item.id}
            data-muncul="halaman"
            className="album-halaman snap-center"
          >
            <div className="album-balik">
              <div className="album-kertas">
                {item.photoUrl && (
                  <div className="album-foto">
                    <Image
                      src={item.photoUrl}
                      alt=""
                      width={480}
                      height={600}
                      sizes="(min-width: 768px) 336px, 72vw"
                      unoptimized={item.photoUrl.endsWith(".svg")}
                      className="aspect-4/5 w-full object-cover"
                    />
                  </div>
                )}
                {item.date && (
                  <p className="album-pita text-sm text-romansa-gading wrap-anywhere">
                    {item.date}
                  </p>
                )}
                <h3 className="font-romansa-tangan text-4xl leading-tight text-romansa-marun wrap-anywhere">
                  {item.title}
                </h3>
                <p className="mt-2 leading-relaxed whitespace-pre-line wrap-anywhere">
                  {item.text}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {isMultiple && (
        <div className="relative flex justify-center gap-5">
          <button
            type="button"
            onClick={() => turnTo(index - 1)}
            disabled={index === 0}
            aria-label="Cerita sebelumnya"
            className={arrowClass}
          >
            <Arrow path="M14.5 5L8 12L14.5 19" />
          </button>
          <button
            type="button"
            onClick={() => turnTo(index + 1)}
            disabled={index === items.length - 1}
            aria-label="Cerita berikutnya"
            className={arrowClass}
          >
            <Arrow path="M9.5 5L16 12L9.5 19" />
          </button>
        </div>
      )}
    </>
  );
}

function Arrow({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
