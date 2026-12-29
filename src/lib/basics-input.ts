import type { PostgrestError } from "@supabase/supabase-js";
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH } from "./slug";

/** Isian "Info dasar", sama seperti kolom di tabel invitations. */
export type BasicsValues = {
  title: string;
  slug: string;
  theme_id: string;
  music_id: string | null;
};

type BasicsResult =
  | { values: BasicsValues; error?: undefined }
  | { values?: undefined; error: string };

export function parseBasics(read: (key: string) => unknown): BasicsResult {
  const readText = (key: string) => {
    const value = read(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const title = readText("title");
  const slug = readText("slug");
  const themeId = readText("themeId");
  const musicId = readText("musicId");

  if (!title) return { error: "Isi nama undangan." };
  if (title.length > 150) {
    return { error: "Nama undangan paling panjang 150 huruf." };
  }
  if (slug.length < SLUG_MIN_LENGTH || slug.length > SLUG_MAX_LENGTH) {
    return {
      error: `Alamat link harus ${SLUG_MIN_LENGTH}–${SLUG_MAX_LENGTH} karakter.`,
    };
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return {
      error: "Alamat link hanya boleh berisi huruf kecil, angka, dan tanda -.",
    };
  }
  if (!themeId) return { error: "Pilih tema." };

  return {
    values: { title, slug, theme_id: themeId, music_id: musicId || null },
  };
}

export const slugTakenMessage =
  "Alamat link ini sudah dipakai. Coba tambahkan tanggal atau nama lain.";
export const slugReservedMessage =
  "Alamat link ini dipakai oleh sistem. Pilih yang lain.";

export const isSlugTaken = (error: PostgrestError) => error.code === "23505";
export const isLimitReached = (error: PostgrestError) =>
  error.message.includes("sudah punya 10 undangan");

export function saveErrorMessage(error: PostgrestError): string {
  // Batas ini dijaga database, jadi tetap benar walau dua orang
  // menyimpan alamat yang sama pada saat bersamaan.
  if (isSlugTaken(error)) return slugTakenMessage;
  if (error.message.includes("invitations_slug_reserved")) {
    return slugReservedMessage;
  }
  if (error.message.includes("invitations_content_check")) {
    return "Isian terlalu panjang. Ringkas kisah cinta, lalu simpan lagi.";
  }
  if (isLimitReached(error)) {
    return "Satu akun maksimal 10 undangan. Hubungi admin kalau perlu lebih.";
  }
  console.error("Undangan gagal disimpan:", error.code, error.message);
  return "Undangan gagal disimpan. Silakan coba lagi.";
}
