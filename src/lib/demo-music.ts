import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Music } from "@/types/invitation";
import { resolveTrackUrl } from "./custom-music";
import { createStatelessClient } from "./supabase/server";

/** Penanda simpanan yang dihapus saat admin mengubah musik */
export const DEMO_MUSIC_TAG = "musik-demo";

/**
 * Musik demo pilihan admin. `null` kalau belum dipilih, sedang disembunyikan,
 * atau database tidak bisa dibaca.
 */
export async function getDemoMusic(): Promise<Music | null> {
  "use cache";
  cacheTag(DEMO_MUSIC_TAG);
  try {
    const { data, error } = await createStatelessClient()
      .from("music_tracks")
      .select("title, url")
      .eq("is_demo", true)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    cacheLife("days");
    return data && { title: data.title, url: resolveTrackUrl(data.url) };
  } catch (error) {
    console.error("Musik demo gagal dibaca:", error);
    cacheLife("minutes");
    return null;
  }
}
