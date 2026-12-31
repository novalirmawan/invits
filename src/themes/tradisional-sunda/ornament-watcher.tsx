"use client";

import { useEffect, useRef } from "react";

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

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      observers.push(
        // Disembunyikan hanya saat seluruhnya di luar layar, dan tidak saat
        // tamu sedang mengisi formulir di dalamnya.
        watch("[data-muncul]", (target, { isIntersecting }) => {
          if (isIntersecting || target.contains(document.activeElement)) return;
          target.removeAttribute("data-terlihat");
        }),
        watch(
          "[data-muncul]",
          (target, { isIntersecting, boundingClientRect }) => {
            if (!isIntersecting || target.hasAttribute("data-terlihat")) return;
            target.toggleAttribute(
              "data-dari-atas",
              boundingClientRect.top < 0,
            );
            target.setAttribute("data-terlihat", "");
          },
          { rootMargin: "-5% 0px -10% 0px" },
        ),
      );
    }
    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  return <span ref={ref} hidden />;
}
