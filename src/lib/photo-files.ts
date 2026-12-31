import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Kegagalan di sini hanya menyisakan file, jadi tidak mengganggu pelanggan. */
export async function removePhotoFiles(
  supabase: SupabaseClient,
  paths: string[],
) {
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from("photos").remove(paths);
  if (error) console.error("File foto gagal dihapus:", error.message);
}
