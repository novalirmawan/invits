"use client";

import { useEffect, useRef } from "react";

/**
 * Menandai hiasan yang sedang di luar layar dengan data-jauh. Animasinya
 * berhenti di sana (theme.css), jadi baru mulai saat pertama kali terlihat dan
 * HP tidak menggambar hiasan yang tidak tampak.
 */
export function OrnamentWatcher() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const theme = ref.current?.closest("[data-tema]");
    if (!theme) return;
    const ornaments = theme.querySelectorAll("[data-hias]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute("data-jauh", !isIntersecting);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    ornaments.forEach((ornament) => observer.observe(ornament));
    return () => observer.disconnect();
  }, []);

  return <span ref={ref} hidden />;
}
