"use client";

import Image from "next/image";
import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { GalleryItem } from "@/types/invitation";

type Props = {
  items: GalleryItem[];
  className: string;
  /** Termasuk bentuk fotonya, misalnya aspect-4/5 */
  itemClassName: string;
  /** Lebar foto di kisi, supaya browser mengunduh ukuran yang pas */
  imageSizes: string;
  /** Cara foto muncul saat digulir. Selain "tirai", gerakannya milik tema. */
  reveal?: string;
};

const controlClass =
  "flex size-12 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-90 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-30";

function photoLabel({ caption }: GalleryItem, index: number) {
  return caption ? `foto: ${caption}` : `foto ${index + 1}`;
}

/** Kisi foto. Foto yang ditekan membesar dan bisa digeser ke foto lain. */
export function Gallery({
  items,
  className,
  itemClassName,
  imageSizes,
  reveal = "tirai",
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function goTo(next: number, behavior: ScrollBehavior = "auto") {
    const track = trackRef.current;
    if (!track || next < 0 || next >= items.length) return;
    track.scrollTo({ left: next * track.clientWidth, behavior });
  }

  function openAt(selected: number) {
    setIndex(selected);
    dialogRef.current?.showModal();
    goTo(selected, "instant");
  }

  function handleScroll() {
    const track = trackRef.current;
    if (track?.clientWidth) {
      setIndex(Math.round(track.scrollLeft / track.clientWidth));
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    goTo(index + step);
  }

  return (
    <>
      <ul className={className}>
        {items.map((item, i) => (
          <li
            key={item.id}
            data-muncul={reveal}
            style={{ "--tunda": `${(i % 2) * 150}ms` } as CSSProperties}
          >
            <button
              type="button"
              onClick={() => openAt(i)}
              aria-label={`Perbesar ${photoLabel(item, i)}`}
              className={`group relative block w-full cursor-zoom-in overflow-hidden ${itemClassName}`}
            >
              <Image
                src={item.url}
                alt=""
                fill
                sizes={imageSizes}
                unoptimized={item.url.endsWith(".svg")}
                className="object-cover transition-[scale] duration-700 ease-out group-hover:scale-105 group-active:scale-105 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Galeri foto"
        onKeyDown={handleKeyDown}
        className="dialog-galeri m-0 h-dvh max-h-none w-screen max-w-none bg-black text-white open:flex open:flex-col"
      >
        <div className="flex items-center justify-between py-2 pr-2 pl-5">
          <p>
            {index + 1} dari {items.length}
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup galeri"
            className={controlClass}
          >
            <Icon path="M6 6L18 18M18 6L6 18" />
          </button>
        </div>
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none] motion-safe:scroll-smooth"
        >
          {items.map((item, i) => (
            <div
              key={item.id}
              className="relative h-full w-full shrink-0 snap-center snap-always"
            >
              <Image
                src={item.url}
                alt={photoLabel(item, i)}
                fill
                sizes="100vw"
                unoptimized={item.url.endsWith(".svg")}
                className="object-contain"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Foto sebelumnya"
            className={controlClass}
          >
            <Icon path="M15 5L8 12L15 19" />
          </button>
          <p aria-live="polite" className="min-w-0 text-center wrap-anywhere">
            {items[index]?.caption}
          </p>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === items.length - 1}
            aria-label="Foto berikutnya"
            className={controlClass}
          >
            <Icon path="M9 5L16 12L9 19" />
          </button>
        </div>
      </dialog>
    </>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
