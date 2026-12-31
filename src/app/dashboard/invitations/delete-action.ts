"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMyInvitation } from "@/lib/invitations";
import { removeInvitation } from "@/lib/remove-invitation";
import { toTypedSlug } from "@/lib/slug";
import type { SaveState } from "./actions";

const failed = { error: "Undangan gagal dihapus. Silakan coba lagi." };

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

  if (!(await removeInvitation(id))) return failed;

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard?dihapus");
}
