import { supabaseUrl } from "./supabase/config";

// Juga dijaga di database (lihat migrasi musik sendiri).
export const MAX_MUSIC_BYTES = 10 * 1024 * 1024;
export const MAX_MUSIC_TITLE_LENGTH = 100;

/** Titik mulai lagu paling jauh, dalam detik (99:59) */
export const MAX_MUSIC_START = 99 * 60 + 59;

/** Nilai pilihan musik untuk lagu unggahan sendiri. */
export const CUSTOM_MUSIC_ID = "custom";

export type AudioFormat = "mp3" | "m4a";

export const audioContentTypes: Record<AudioFormat, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
};

/** Kenali dari isi file, karena nama file bisa salah. Butuh 12 byte awal. */
export function detectAudioFormat(bytes: Uint8Array): AudioFormat | null {
  const text = String.fromCharCode(...bytes.subarray(0, 12));
  if (text.startsWith("ID3")) return "mp3";
  // Awal potongan MP3 tanpa judul lagu. Bit "layer" membedakannya dari AAC.
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0 && bytes[1] & 0x06) {
    return "mp3";
  }
  return text.slice(4, 8) === "ftyp" ? "m4a" : null;
}

const storagePrefix = "/storage/v1/object/public/music/";

export function customMusicUrl(path: string): string {
  return `${supabaseUrl}${storagePrefix}${path}`;
}

/** Folder musik bawaan yang diunggah admin */
export const TRACK_FOLDER = "bawaan";

/** Alamat yang disimpan di database, tanpa nama server Supabase. */
export function toTrackUrl(path: string): string {
  return storagePrefix + path;
}

/** Kebalikannya. `null` untuk musik yang ikut di folder public. */
export function getTrackPath(url: string): string | null {
  return url.startsWith(storagePrefix) ? url.slice(storagePrefix.length) : null;
}

export function resolveTrackUrl(url: string): string {
  const path = getTrackPath(url);
  return path ? customMusicUrl(path) : url;
}
