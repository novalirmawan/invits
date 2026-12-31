import "server-only";
import { revalidatePath, updateTag } from "next/cache";

/** Penanda simpanan yang memakai isi undangan ini */
export function invitationTag(id: string): string {
  return `undangan-${id}`;
}

/** Dipanggil setiap isi undangan berubah. */
export function refreshInvitation(id: string) {
  revalidatePath("/dashboard", "layout");
  // Kalau undangannya isi demo tema, halaman demonya ikut diperbarui.
  updateTag(invitationTag(id));
}
