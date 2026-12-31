import type { Attendance } from "@/types/invitation";
import { MAX_NAME_LENGTH, parseGuestName } from "./guest-name";

export type Guest = {
  id: string;
  name: string;
  group: string;
  /** Kode di link pribadi */
  code: string;
  /** Angka dengan kode negara, atau kosong. Lihat `parsePhone()`. */
  phone: string;
  isSent: boolean;
  /** Kosong kalau belum menjawab lewat link pribadinya */
  answer: { attendance: Attendance; guestCount: number } | null;
};

export const MAX_GUESTS = 1000;
export const MAX_GROUP_LENGTH = 50;

/** Nama dan grup yang sama dianggap tamu yang sama. */
export function guestKey({ name, group }: Pick<Guest, "name" | "group">) {
  return JSON.stringify([name.toLowerCase(), group.toLowerCase()]);
}

/** Rapikan satu nama, atau `null` kalau kosong atau terlalu panjang. */
export function cleanGuestName(text: string): string | null {
  const isTooLong = Array.from(text.trim()).length > MAX_NAME_LENGTH;
  return isTooLong ? null : parseGuestName(text);
}

/**
 * Pecah teks tempelan jadi nama, satu nama per baris. Nomor urut dan tanda
 * daftar di depan nama dibuang. Dari Excel, dipakai kolom pertama yang berisi
 * huruf.
 */
export function parseGuestLines(text: string): {
  names: string[];
  tooLong: string[];
} {
  const names: string[] = [];
  const tooLong: string[] = [];
  for (const line of text.split(/\r\n|[\r\n]/)) {
    const cells = line.split("\t");
    const cell = cells.find((value) => /\p{L}/u.test(value)) ?? cells[0];
    const text = cell.replace(/^\s*(?:\d+\s*[.)]|[-*•–])\s+/, "").trim();
    if (!text) continue;
    const name = cleanGuestName(text);
    if (name) names.push(name);
    else tooLong.push(text);
  }
  return { names, tooLong };
}
