"use client";

import { useSyncExternalStore } from "react";
import type { RsvpAnswer } from "@/lib/rsvp-api";

/** Jawaban yang diingat di perangkat tamu, supaya bisa diubah lagi nanti. */
export type SavedRsvp = {
  /** Kunci acak untuk mengubah jawaban ini */
  senderKey: string;
  /** Kosong berarti belum pernah berhasil terkirim */
  sent?: { id: string; answer: RsvpAnswer };
};

// Cadangan kalau browser menolak menyimpan, misalnya mode penyamaran.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function parse(text: string | null): SavedRsvp | null {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function createKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Setiap tamu (kode atau nama di link) punya jawaban sendiri, supaya satu HP bisa dipakai
 * menjawab untuk beberapa tamu.
 */
export function useSavedRsvp(slug: string, guest: string | null) {
  const key = `invits-rsvp:${slug}:${guest ?? ""}`;
  const text = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const saved = parse(text);

  function save(value: SavedRsvp) {
    const next = JSON.stringify(value);
    memory.set(key, next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Cukup disimpan di memori sampai halaman ditutup.
    }
    listeners.forEach((listener) => listener());
  }

  return { saved, save, createKey };
}
