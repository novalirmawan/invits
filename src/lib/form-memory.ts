"use client";

import { useSyncExternalStore } from "react";

// Ingatan singkat formulir "Undangan baru" selama pengguna berpindah halaman,
// misalnya melihat demo dulu. Hilang saat halaman dimuat ulang.

export type TypedBasics = {
  title: string;
  slug: string;
  isSlugCustom: boolean;
  musicId: string;
};
/** Tema dari tombol "Gunakan Tema", beserta isian yang sudah diketik */
type ThemePick = { themeId: string; typed: TypedBasics | null };

let typed: TypedBasics | null = null;
let pick: ThemePick | null = null;
const listeners = new Set<() => void>();

function setPick(next: ThemePick | null) {
  pick = next;
  listeners.forEach((notify) => notify());
}

export function rememberTyped(values: TypedBasics) {
  typed = values;
}

export function pickTheme(themeId: string) {
  setPick({ themeId, typed });
}

/** Dipanggil saat formulir dikirim, supaya undangan berikutnya kosong. */
export function forgetForm() {
  typed = null;
  setPick(null);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export const useThemePick = () =>
  useSyncExternalStore(
    subscribe,
    () => pick,
    () => null,
  );
