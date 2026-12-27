import { useEffect, type RefObject } from "react";

/** Sampul dibiarkan hampir hilang dulu, supaya tidak bertumpuk dengan isi. */
const COVER_EXIT_MS = 550;

/**
 * Menandai elemen [data-muncul] dengan data-terlihat saat masuk layar.
 * Gerakannya sendiri ada di animations.css dan CSS milik tema.
 */
export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
) {
  // Isi disembunyikan sejak masih di balik sampul, supaya tidak berkedip.
  useEffect(() => {
    const container = containerRef.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    container?.setAttribute("data-animasi", "");
    return () => container?.removeAttribute("data-animasi");
  }, [containerRef]);

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          // Yang sudah terlewat di atas layar juga ditampilkan.
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          target.setAttribute("data-terlihat", "");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    const elements = containerRef.current.querySelectorAll("[data-muncul]");
    const timer = setTimeout(
      () => elements.forEach((element) => observer.observe(element)),
      COVER_EXIT_MS,
    );
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [containerRef, isOpen]);
}
