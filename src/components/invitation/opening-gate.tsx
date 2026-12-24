"use client";

import { useRef, useState, type ReactNode } from "react";

type Props = {
  cover: ReactNode;
  children: ReactNode;
  coverClassName: string;
  buttonClassName: string;
};

/** Menahan isi undangan di balik sampul sampai tamu menekan "Buka Undangan". */
export function OpeningGate({
  cover,
  children,
  coverClassName,
  buttonClassName,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLElement>(null);

  function open() {
    setIsOpen(true);
    // Tunggu isi undangan aktif dulu, lalu pindahkan fokus untuk pembaca layar.
    requestAnimationFrame(() =>
      contentRef.current?.focus({ preventScroll: true }),
    );
  }

  return (
    <>
      <div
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
      </div>
      <main
        ref={contentRef}
        tabIndex={-1}
        inert={!isOpen}
        className={`outline-none ${isOpen ? "" : "h-dvh overflow-hidden"}`}
      >
        {children}
      </main>
    </>
  );
}
