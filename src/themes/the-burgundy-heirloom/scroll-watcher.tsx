"use client";

import { useEffect, useRef } from "react";
import { replayOnScroll } from "@/components/invitation/replay-on-scroll";

/**
 * Animasi berlaku juga saat digulir ke atas. Hiasan aula disiapkan lagi
 * setelah aulanya keluar layar, lalu masuk kembali saat didatangi.
 */
export function ScrollWatcher() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const theme = ref.current?.closest("[data-tema]");
    const main = theme?.querySelector("main");
    const hall = theme?.querySelector(".aula");
    if (!theme || !main || !hall) return;

    const observer = new IntersectionObserver(
      ([{ isIntersecting, intersectionRatio }]) => {
        if (!isIntersecting) {
          hall.setAttribute("data-kembali", "");
          hall.setAttribute("data-jauh", "");
        } else if (intersectionRatio >= 0.35) {
          hall.removeAttribute("data-jauh");
        }
      },
      { threshold: [0, 0.35] },
    );
    let stopReplay: (() => void) | undefined;

    // Baru bekerja setelah undangan dibuka, supaya sampulnya ringan.
    const begin = () => {
      if (stopReplay || !main.hasAttribute("data-dibuka")) return;
      opened.disconnect();
      observer.observe(hall);
      stopReplay = replayOnScroll(theme);
    };
    const opened = new MutationObserver(begin);
    opened.observe(main, { attributeFilter: ["data-dibuka"] });
    begin();

    return () => {
      opened.disconnect();
      observer.disconnect();
      stopReplay?.();
    };
  }, []);

  return <span ref={ref} hidden />;
}
