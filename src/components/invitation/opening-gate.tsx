"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Music } from "@/types/invitation";
import { useBackgroundMusic } from "./use-background-music";
import { useScrollReveal } from "./use-scroll-reveal";

type Props = {
  cover: ReactNode;
  children: ReactNode;
  coverClassName: string;
  /** Cara sampul menghilang. Bawaannya bergeser ke atas. */
  coverOpenClassName?: string;
  buttonClassName: string;
  music?: Music;
  musicButtonClassName: string;
  /** Ikon milik tema. Tombolnya punya data-berbunyi selama musik menyala. */
  musicIcon?: ReactNode;
};

/** Menahan isi undangan di balik sampul sampai tamu menekan "Buka Undangan". */
export function OpeningGate({
  cover,
  children,
  coverClassName,
  coverOpenClassName = "-translate-y-full duration-1000",
  buttonClassName,
  music: track,
  musicButtonClassName,
  musicIcon,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const music = useBackgroundMusic(track);
  const contentRef = useRef<HTMLElement>(null);
  useScrollReveal(contentRef, isOpen);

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
        data-terbuka={isOpen || undefined}
        className={`fixed inset-x-0 top-(--bar-demo,0px) bottom-0 z-50 overflow-y-auto transition-[translate,opacity,visibility] ease-in-out motion-reduce:transition-none ${
          isOpen ? `invisible ${coverOpenClassName}` : ""
        } ${coverClassName}`}
      >
        {/* Hiasan yang keluar dari tepi dipotong, supaya sampul tidak bergeser. */}
        <div className="relative flex min-h-full w-full flex-col items-center justify-center overflow-x-clip">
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
        data-dibuka={isOpen || undefined}
        className={`outline-none ${isOpen ? "" : "h-dvh overflow-hidden"}`}
      >
        {children}
      </main>
      {track && (
        <>
          <audio {...music.audioProps} />
          {isOpen && (
            <button
              type="button"
              onClick={music.toggle}
              data-berbunyi={music.isPlaying || undefined}
              aria-label={music.isPlaying ? "Matikan musik" : "Nyalakan musik"}
              // Di HP, tombol duduk di atas menu bawah.
              className={`animasi-menu fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-4 z-40 flex size-12 items-center justify-center rounded-full ${musicButtonClassName}`}
            >
              {musicIcon ?? <MusicIcon isPlaying={music.isPlaying} />}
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
      className={`size-6 ${isPlaying ? "animasi-musik" : ""}`}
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
