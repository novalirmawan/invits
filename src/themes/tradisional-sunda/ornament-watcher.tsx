"use client";

import { useEffect, useRef } from "react";
import { replayOnScroll } from "@/components/invitation/replay-on-scroll";

/**
 * Menghidupkan isi undangan ke dua arah gulir:
 * - Hiasan masuk saat terlihat dan keluar saat mendekati tepi layar
 *   (data-jauh). Gerakannya ada di theme.css.
 * - Tulisan dan foto yang sudah keluar layar muncul lagi saat didatangi.
 * - Kupu-kupu mulai mengikuti tamu setelah bagian pembuka terlewati.
 */
export function OrnamentWatcher() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const theme = ref.current?.closest("[data-tema]");
    if (!theme) return;
    const watch = (
      selector: string,
      onChange: (target: Element, entry: IntersectionObserverEntry) => void,
      options?: IntersectionObserverInit,
    ) => {
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((entry) => onChange(entry.target, entry)),
        options,
      );
      theme
        .querySelectorAll(selector)
        .forEach((element) => observer.observe(element));
      return observer;
    };

    const observers = [
      watch(
        '[data-hias=""]',
        (target, { isIntersecting }) =>
          target.toggleAttribute("data-jauh", !isIntersecting),
        // Tepinya di dalam layar, supaya animasi keluarnya terlihat.
        { rootMargin: "-9% 0px -12% 0px" },
      ),
      watch(
        '[data-hias="adegan"]',
        (target, { isIntersecting, intersectionRatio }) => {
          target.toggleAttribute("data-jauh", !isIntersecting);
          theme
            .querySelector(".sunda-kawanan")
            ?.toggleAttribute("data-terbang", intersectionRatio < 0.4);
        },
        { threshold: [0, 0.4] },
      ),
    ];

    const stopReplay = replayOnScroll(theme);
    return () => {
      observers.forEach((observer) => observer.disconnect());
      stopReplay();
    };
  }, []);

  return <span ref={ref} hidden />;
}
