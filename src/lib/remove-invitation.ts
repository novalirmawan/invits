import "server-only";
import { createClient } from "./supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

/** Foto dan lagu disimpan di folder bernama id undangannya. */
async function removeFolder(
  supabase: SupabaseClient,
  bucketName: "photos" | "music",
  id: string,
): Promise<boolean> {
  const bucket = supabase.storage.from(bucketName);
  const { data: files, error } = await bucket.list(id, { limit: 1000 });
  if (error) {
    console.error(`File ${bucketName} gagal dibaca:`, error.message);
    return false;
  }
  if (files.length === 0) return true;
  const removal = await bucket.remove(files.map(({ name }) => `${id}/${name}`));
  if (removal.error) {
    console.error(`File ${bucketName} gagal dihapus:`, removal.error.message);
    return false;
  }
  return true;
}

/**
 * Hapus undangan beserta filenya. Database memastikan undangannya milik akun
 * yang sedang masuk. `false` kalau gagal.
 */
export async function removeInvitation(id: string): Promise<boolean> {
  const supabase = await createClient();
  // File lebih dulu, karena izin menghapusnya ikut hilang bersama undangannya.
  const removals = await Promise.all([
    removeFolder(supabase, "photos", id),
    removeFolder(supabase, "music", id),
  ]);
  if (removals.includes(false)) return false;

  // Acara, galeri, amplop, tamu, dan RSVP ikut terhapus oleh database.
  const { error } = await supabase.from("invitations").delete().eq("id", id);
  if (error) {
    console.error("Undangan gagal dihapus:", error.code, error.message);
  }
  return !error;
}
