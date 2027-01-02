"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/current-user";
import { isSandbox } from "@/lib/midtrans";
import {
  canPayOnline,
  getLatestPayment,
  type Payment,
  startCheckout,
  syncPayment,
} from "@/lib/payments";
import { refreshInvitation } from "@/lib/refresh-invitation";
import type { SaveState } from "./actions";

const refusals: Record<string, string> = {
  not_found: "Undangan tidak ditemukan.",
  suspended: "Undangan ini dinonaktifkan. Hubungi admin dulu.",
  incomplete: "Lengkapi dulu nama mempelai dan acaranya.",
};

/** Membuka halaman bayar Midtrans. */
export async function startPayment(id: string): Promise<SaveState> {
  const { id: userId } = await requireUser();
  if (!(await canPayOnline())) {
    return { error: "Pembayaran belum tersedia. Hubungi admin." };
  }
  let url: string;
  try {
    url = await startCheckout(id, userId);
  } catch (error) {
    const { message, cause } = error as Error;
    if (typeof cause === "string" && refusals[cause]) {
      return { error: refusals[cause] };
    }
    console.error("Tagihan gagal dibuat:", message);
    return {
      error: `Halaman bayar gagal dibuka. Coba lagi sebentar lagi.${
        // Mode uji hanya dilihat admin, jadi penyebabnya boleh ditampilkan.
        isSandbox ? ` (Mode uji: ${message})` : ""
      }`,
    };
  }
  redirect(url);
}

/** Status tagihan terakhir undangan ini, setelah dicek ke Midtrans. */
export async function checkPayment(
  id: string,
): Promise<Payment["status"] | null> {
  await requireUser();
  const payment = await getLatestPayment(id);
  if (payment?.status !== "pending") {
    if (payment) refreshInvitation(id);
    return payment?.status ?? null;
  }
  try {
    const latest = await syncPayment(payment.id);
    if (latest && latest.status !== "pending") refreshInvitation(id);
    return latest?.status ?? null;
  } catch (error) {
    console.error("Status pembayaran gagal dicek:", payment.id, error);
    return null;
  }
}
