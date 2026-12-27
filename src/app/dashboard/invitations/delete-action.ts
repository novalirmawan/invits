"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMyInvitation } from "@/lib/invitations";
import { toTypedSlug } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";
import type { SaveState } from "./actions";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

const failed = { error: "Undangan gagal dihapus. Silakan coba lagi." };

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
 * Hapus undangan beserta semua isinya. Jatah uji coba tidak kembali, karena
 * dicatat di akun, bukan di undangan.
 */
export async function deleteInvitation(
  id: string,
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const invitation = await getMyInvitation(id);
  if (!invitation) return { error: "Undangan tidak ditemukan." };
  if (toTypedSlug(String(formData.get("slug"))) !== invitation.slug) {
    return { error: "Alamat yang diketik belum sama." };
  }

  const supabase = await createClient();
  // File lebih dulu, karena izin menghapusnya ikut hilang bersama undangannya.
  const removals = await Promise.all([
    removeFolder(supabase, "photos", id),
    removeFolder(supabase, "music", id),
  ]);
  if (removals.includes(false)) return failed;

  // Acara, galeri, amplop, tamu, dan RSVP ikut terhapus oleh database.
  const { error } = await supabase.from("invitations").delete().eq("id", id);
  if (error) {
    console.error("Undangan gagal dihapus:", error.code, error.message);
    return failed;
  }

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard?dihapus");
}
