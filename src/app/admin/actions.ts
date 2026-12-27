"use server";

import { revalidatePath } from "next/cache";
import {
  activeMonths,
  CUSTOM_DATE,
  endOfDay,
  extendExpiry,
  KEEP_EXPIRY,
} from "@/lib/active-period";
import { getAdminInvitation, requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export type AdminState = { error?: string; message?: string };

const errorMessages: Record<string, string> = {
  bad_expiry: "Pilih masa aktif di masa depan, paling lama 10 tahun.",
  not_found: "Undangan tidak ditemukan.",
  changed: "Masa aktifnya baru saja berubah. Muat ulang, lalu periksa lagi.",
  incomplete: "Nama mempelai atau acaranya belum diisi pelanggan.",
  not_published: "Undangan ini tidak sedang terbit. Muat ulang halamannya.",
};

function toState(
  error: { hint?: string; code: string; message: string } | null,
  message: string,
): AdminState {
  if (error) {
    const known = errorMessages[error.hint ?? ""];
    if (!known) console.error("Aksi admin gagal:", error.code, error.message);
    return { error: known ?? "Gagal disimpan. Muat ulang, lalu coba lagi." };
  }
  revalidatePath("/admin", "layout");
  return { message };
}

export async function activateInvitation(
  id: string,
  /** Masa aktif yang tampil di layar, untuk mencegah tertambah dua kali */
  previousExpiry: string | null,
  _state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  await requireAdmin();
  const invitation = await getAdminInvitation(id);
  if (!invitation) return { error: errorMessages.not_found };

  const period = formData.get("period");
  const months = activeMonths.find((value) => String(value) === period);
  let newExpiry: string | null = null;
  if (months) {
    newExpiry = extendExpiry(invitation.expiresAt, months, Date.now());
  } else if (period === KEEP_EXPIRY) {
    newExpiry = invitation.expiresAt;
  } else if (period === CUSTOM_DATE) {
    newExpiry = endOfDay(String(formData.get("date")));
    if (!newExpiry) return { error: "Isi tanggal akhir masa aktif." };
  }
  if (!newExpiry) return { error: "Pilih masa aktif." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_activate_invitation", {
    target: id,
    previous: previousExpiry,
    new_expiry: newExpiry,
  });
  return toState(error, "Masa aktif tersimpan. Tamu bisa membuka undangannya.");
}

export async function suspendInvitation(id: string): Promise<AdminState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_suspend_invitation", {
    target: id,
  });
  return toState(
    error,
    "Undangan dinonaktifkan. Tamu tidak bisa membukanya lagi.",
  );
}
