import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createStatelessClient } from "./supabase/server";

/** Penanda simpanan yang dihapus saat admin mengubah tema */
export const THEMES_TAG = "tema";

/**
 * Tema untuk halaman depan, disimpan supaya halamannya tetap cepat. `null`
 * kalau database tidak bisa dibaca, lalu semua tema ditampilkan.
 */
export async function getActiveThemes(): Promise<string[] | null> {
  "use cache";
  cacheTag(THEMES_TAG);
  try {
    const { data, error } = await createStatelessClient()
      .from("themes")
      .select("id")
      .eq("is_active", true);
    if (error) throw new Error(error.message);
    cacheLife("days");
    return data.map(({ id }) => id as string);
  } catch (error) {
    console.error("Tema aktif gagal dibaca:", error);
    cacheLife("minutes");
    return null;
  }
}
