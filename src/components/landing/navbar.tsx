"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { useAccountStatus } from "./account-status";
import {
  container,
  outlineButton,
  smallOutlineButton,
  smallSolidButton,
} from "./styles";

type Props = { items: { id: string; label: string }[] };

export function Navbar({ items }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const activeId = useActiveSection(items);
  const { isSignedIn, hasInvitations } = useAccountStatus();
  const account = isSignedIn
    ? { href: "/dashboard", label: "Undangan Saya" }
    : { href: "/login", label: "Masuk" };

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    }
    // Menu HP tidak boleh tertinggal terbuka saat layar melebar.
    const desktop = matchMedia("(min-width: 64rem)");
    const close = () => setIsOpen(false);
    document.addEventListener("keydown", handleKey);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", handleKey);
      desktop.removeEventListener("change", close);
    };
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-invits-garis bg-invits-gading/95 backdrop-blur">
      <div
        className={`${container} flex h-18 items-center justify-between gap-2`}
      >
        <a href="#beranda" className="inline-flex min-h-11 items-center">
          <Logo isCompact />
        </a>
        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex gap-7">
            {items.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={activeId === id ? "true" : undefined}
                  className="inline-flex min-h-11 items-center border-b-2 border-transparent transition-colors hover:text-invits-cokelat aria-[current]:border-invits-emas aria-[current]:font-medium"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          {!hasInvitations && (
            <Link
              href={account.href}
              className={`${smallOutlineButton} max-lg:hidden lg:px-5`}
            >
              {account.label}
            </Link>
          )}
          <Link
            href={hasInvitations ? account.href : "/undangan/baru"}
            className={`${smallSolidButton} lg:px-5`}
          >
            {hasInvitations ? account.label : "Buat Undangan"}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls="menu-hp"
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setIsOpen(!isOpen)}
            className="-mr-2.5 inline-flex size-11 items-center justify-center lg:hidden"
          >
            {isOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      <nav
        id="menu-hp"
        aria-label="Menu utama"
        hidden={!isOpen}
        className="absolute inset-x-0 top-full max-h-[calc(100svh-4.5rem)] overflow-y-auto border-b border-invits-garis bg-invits-gading shadow-lg lg:hidden"
      >
        <ul className={`${container} py-3`}>
          {items.map(({ id, label }) => (
            <li key={id} className="border-b border-invits-garis">
              <a
                href={`#${id}`}
                aria-current={activeId === id ? "true" : undefined}
                onClick={() => setIsOpen(false)}
                className="flex min-h-13 items-center aria-[current]:font-semibold aria-[current]:text-invits-cokelat"
              >
                {label}
              </a>
            </li>
          ))}
          <li className="py-4">
            <Link href={account.href} className={`${outlineButton} w-full`}>
              {account.label}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

/** Bagian yang sedang melewati sepertiga atas layar. */
function useActiveSection(items: Props["items"]) {
  const [activeId, setActiveId] = useState(items[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find(({ isIntersecting }) => isIntersecting);
        if (entry) setActiveId(entry.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  return activeId;
}
