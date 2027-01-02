"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { hasMidtransKey } from "@/lib/midtrans";
import { syncPayment } from "@/lib/payments";
import { hasSecretKey } from "@/lib/supabase/secret";
import type { AdminState } from "../actions";

/** Mencocokkan satu tagihan dengan catatan Midtrans. */
export async function recheckPayment(id: string): Promise<AdminState> {
  await requireAdmin();
  if (!hasMidtransKey || !hasSecretKey) {
    return { error: "Kunci Midtrans atau Supabase belum diisi di Vercel." };
  }
  try {
    await syncPayment(id);
  } catch (error) {
    console.error("Pembayaran gagal dicek:", id, error);
    return { error: "Midtrans belum bisa dihubungi. Coba lagi nanti." };
  }
  revalidatePath("/admin", "layout");
  return { message: "Sesuai catatan Midtrans." };
}
