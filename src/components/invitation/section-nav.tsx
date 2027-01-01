"use client";

import { useEffect, useState, type MouseEvent } from "react";

const SECTIONS = {
  mempelai: {
    label: "Mempelai",
    icon: "M12 20C5 15.5 3 12 3 8.8A4.6 4.6 0 0 1 12 7A4.6 4.6 0 0 1 21 8.8C21 12 19 15.5 12 20Z",
  },
  acara: {
    label: "Acara",
    icon: "M4 6H20V20H4ZM4 10.5H20M8 3.5V7.5M16 3.5V7.5",
  },
  galeri: {
    label: "Galeri",
    icon: "M3.5 5H20.5V19H3.5ZM4 17L9 12L12.5 15.5L15.5 12.5L20 17M15.5 9H15.6",
  },
  rsvp: {
    label: "RSVP",
    icon: "M3.5 5H20.5V19H3.5ZM8 12L11 15L16.5 9",
  },
  hadiah: {
    label: "Hadiah",
    icon: "M3.5 8H20.5V12H3.5ZM5 12V20H19V12M12 8V20M12 8C7 8 7 3.5 9.5 3.5S12 8 12 8S12 3.5 14.5 3.5S17 8 12 8",
  },
};

/** ID ini juga dipasang sebagai id bagian di dalam tema. */
export type SectionId = keyof typeof SECTIONS;

type Props = {
  sections: SectionId[];
  className: string;
  /** Gaya tiap menu. Menu yang aktif punya atribut aria-current. */
  itemClassName: string;
  /** Gambar garis pengganti (kotak 24x24), kalau tema punya ikon sendiri */
  icons?: Partial<Record<SectionId, string>>;
};

/** Menu bawah yang meloncat ke bagian undangan. */
export function SectionNav({
  sections,
  className,
  itemClassName,
  icons = {},
}: Props) {
  const [active, setActive] = useState<string | null>(null);
  const key = sections.join(" ");

  useEffect(() => {
    // Bagian yang melewati garis tengah layar dianggap sedang dilihat.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setActive((current) => {
            if (isIntersecting) return target.id;
            return current === target.id ? null : current;
          });
        }
      },
      { rootMargin: "-50% 0px" },
    );
    for (const id of key.split(" ")) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [key]);

  function jump(event: MouseEvent, id: SectionId) {
    const section = document.getElementById(id);
    if (!section) return;
    // Alamat link tidak diubah, supaya tombol kembali di HP tetap wajar.
    event.preventDefault();
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.focus({ preventScroll: true });
    const behavior = isReduced ? "auto" : "smooth";
    section.scrollIntoView({ behavior });

    // Foto yang baru termuat di perjalanan bisa menggeser tujuannya, jadi
    // posisinya dipaskan sekali lagi, kecuali tamu sudah menggulir sendiri.
    const moved = new AbortController();
    const { signal } = moved;
    for (const type of ["pointerdown", "wheel", "touchstart", "keydown"]) {
      addEventListener(type, () => moved.abort(), { signal, passive: true });
    }
    addEventListener(
      "scrollend",
      () => {
        moved.abort();
        section.scrollIntoView({ behavior });
      },
      { signal },
    );
  }

  return (
    <nav
      aria-label="Bagian undangan"
      className={`menu-undangan fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:pb-0 ${className}`}
    >
      <ul className="mx-auto flex max-w-md md:w-md">
        {sections.map((id) => (
          <li key={id} className="flex-1">
            <a
              href={`#${id}`}
              onClick={(event) => jump(event, id)}
              aria-current={active === id ? "true" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-xs ${itemClassName}`}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="ikon-menu size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path pathLength={1} d={icons[id] ?? SECTIONS[id].icon} />
              </svg>
              {SECTIONS[id].label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
