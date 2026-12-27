"use client";

import { useLinkStatus } from "next/link";
import { LogoMark } from "./logo-mark";

/**
 * Taruh di dalam <Link className="relative …">. Selama halamannya disiapkan,
 * hati Invits menutupi tulisan tombolnya, jadi ukurannya tidak berubah.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      role="status"
      data-memuat
      className="absolute inset-0 flex items-center justify-center rounded-full bg-invits-cokelat text-invits-champagne"
    >
      <LogoMark className="logo-memuat h-5 w-auto" />
      <span className="sr-only">Memuat…</span>
    </span>
  );
}
