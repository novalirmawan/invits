"use client";

import { useRef, useState, type ReactNode } from "react";
import { useBackgroundMusic } from "./use-background-music";

type Props = {
  cover: ReactNode;
  children: ReactNode;
  coverClassName: string;
  buttonClassName: string;
  musicUrl?: string;
  musicButtonClassName: string;
};

/** Menahan isi undangan di balik sampul sampai tamu menekan "Buka Undangan". */
export function OpeningGate({
  cover,
  children,
  coverClassName,
  buttonClassName,
  musicUrl,
  musicButtonClassName,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const music = useBackgroundMusic();
  const contentRef = useRef<HTMLElement>(null);

  function open() {
    setIsOpen(true);
    // Browser HP hanya mengizinkan suara yang dimulai dari ketukan tamu.
    music.play();
    // Tunggu isi undangan aktif dulu, lalu pindahkan fokus untuk pembaca layar.
    requestAnimationFrame(() =>
      contentRef.current?.focus({ preventScroll: true }),
    );
  }

  return (
    <>
      <header
        inert={isOpen}
        className={`fixed inset-0 z-50 overflow-y-auto transition-[translate,visibility] duration-1000 ease-in-out motion-reduce:transition-none ${
          isOpen ? "invisible -translate-y-full" : ""
        } ${coverClassName}`}
      >
        <div className="relative flex min-h-full flex-col items-center justify-center">
          {cover}
          <button type="button" onClick={open} className={buttonClassName}>
            Buka Undangan
          </button>
        </div>
      </header>
      <main
        ref={contentRef}
        tabIndex={-1}
        inert={!isOpen}
        className={`outline-none ${isOpen ? "" : "h-dvh overflow-hidden"}`}
      >
        {children}
      </main>
      {musicUrl && (
        <>
          <audio {...music.audioProps} src={musicUrl} loop preload="none" />
          {isOpen && (
            <button
              type="button"
              onClick={music.toggle}
              aria-label={music.isPlaying ? "Matikan musik" : "Nyalakan musik"}
              // Di HP, tombol duduk di atas menu bawah.
              className={`fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-4 z-40 flex size-12 items-center justify-center rounded-full ${musicButtonClassName}`}
            >
              <MusicIcon isPlaying={music.isPlaying} />
            </button>
          )}
        </>
      )}
    </>
  );
}

function MusicIcon({ isPlaying }: { isPlaying: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10V14H7L12 18V6L7 10Z" fill="currentColor" />
      {isPlaying ? (
        <path d="M15.5 9Q17.5 12 15.5 15M18.5 6.5Q22 12 18.5 17.5" />
      ) : (
        <path d="M16 9.5L21 14.5M21 9.5L16 14.5" />
      )}
    </svg>
  );
}
