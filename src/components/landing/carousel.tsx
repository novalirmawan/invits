"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

type Props = { label: string; children: ReactNode };

/** Daftar yang digeser menyamping. Panahnya hilang kalau semua sudah muat. */
export function Carousel({ label, children }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const [canGo, setCanGo] = useState({ back: false, next: false });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    function update() {
      if (!list) return;
      const { scrollLeft, clientWidth, scrollWidth } = list;
      const back = scrollLeft > 4;
      const next = scrollLeft + clientWidth < scrollWidth - 4;
      setCanGo((old) =>
        old.back === back && old.next === next ? old : { back, next },
      );
    }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [children]);

  function move(direction: 1 | -1) {
    const list = listRef.current;
    const item = list?.firstElementChild;
    if (!list || !item) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    list.scrollBy({
      left: direction * (item.getBoundingClientRect().width + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  const arrowClass =
    "inline-flex size-12 items-center justify-center rounded-full border border-invits-garis bg-white shadow-sm transition hover:border-invits-taupe disabled:opacity-40 disabled:shadow-none";

  return (
    <div>
      <ul
        ref={listRef}
        // Supaya tombol panah di keyboard juga bisa menggesernya.
        tabIndex={canGo.back || canGo.next ? 0 : undefined}
        aria-label={label}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pt-1 pb-6 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {children}
      </ul>
      {(canGo.back || canGo.next) && (
        <div className="flex justify-center gap-3">
          <button
            type="button"
            aria-label="Geser ke kiri"
            disabled={!canGo.back}
            onClick={() => move(-1)}
            className={arrowClass}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Geser ke kanan"
            disabled={!canGo.next}
            onClick={() => move(1)}
            className={arrowClass}
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
