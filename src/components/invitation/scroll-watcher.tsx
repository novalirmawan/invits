"use client";

import { useEffect, useRef } from "react";
import { replayOnScroll } from "./replay-on-scroll";

/**
 * Dipasang di tema yang animasinya berlaku juga saat digulir ke atas. Hanya
 * elemen [data-muncul] yang mengulang; bagian pembuka tidak memakainya.
 */
export function ScrollWatcher() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const main = ref.current?.closest("main");
    if (!main) return;
    let stopReplay: (() => void) | undefined;

    // Baru bekerja setelah undangan dibuka, supaya sampulnya ringan.
    const begin = () => {
      if (stopReplay || !main.hasAttribute("data-dibuka")) return;
      opened.disconnect();
      stopReplay = replayOnScroll(main);
    };
    const opened = new MutationObserver(begin);
    opened.observe(main, { attributeFilter: ["data-dibuka"] });
    begin();

    return () => {
      opened.disconnect();
      stopReplay?.();
    };
  }, []);

  return <span ref={ref} hidden />;
}
