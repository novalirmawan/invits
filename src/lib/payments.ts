import "server-only";
import { currentPrice } from "@/data/price";
import { getCurrentUser } from "./current-user";
import {
  createCheckout,
  getMidtransStatus,
  hasMidtransKey,
  isSandbox,
} from "./midtrans";
import { getSiteUrl } from "./site-url";
import { createSecretClient, hasSecretKey } from "./supabase/secret";
import { createClient } from "./supabase/server";

const VALID_MINUTES = 60;

export const paymentColumns =
  "id, invitation_id, invitation_title, amount, months, is_sandbox, status, checkout_url, valid_until, paid_at, applied_at, active_until";

export type Payment = {
  id: string;
  invitation_id: string | null;
  invitation_title: string;
  amount: number;
  months: number;
  is_sandbox: boolean;
  status: "pending" | "paid" | "expired" | "failed" | "refunded";
  checkout_url: string | null;
  valid_until: string;
  paid_at: string | null;
  /** Kosong padahal lunas: undangannya belum bisa diaktifkan */
  applied_at: string | null;
  active_until: string | null;
};

/**
 * Tombol bayar tampil setelah kedua kuncinya diisi di Vercel. Selama mode uji
 * hanya admin yang melihatnya. Database menjaga aturan yang sama.
 */
export async function canPayOnline(): Promise<boolean> {
  if (!hasMidtransKey || !hasSecretKey) return false;
  return !isSandbox || (await getCurrentUser()).isAdmin;
}

/** Pembayaran terakhir undangan ini, sesuai hak akun yang sedang masuk. */
export async function getLatestPayment(
  invitationId: string,
): Promise<Payment | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(paymentColumns)
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<Payment>();
  if (error) {
    // Halaman Terbitkan tetap harus terbuka walau catatan ini gagal dibaca.
    console.error("Pembayaran gagal dibaca:", error.message);
    return null;
  }
  return data;
}

/** Uang yang pernah diterima untuk undangan ini, terbaru dulu. */
export async function getPaymentHistory(
  invitationId: string,
): Promise<Payment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(paymentColumns)
    .eq("invitation_id", invitationId)
    .in("status", ["paid", "refunded"])
    .order("paid_at", { ascending: false })
    .overrideTypes<Payment[], { merge: false }>();
  if (error) {
    console.error("Riwayat pembayaran gagal dibaca:", error.message);
    return [];
  }
  return data;
}

/** Membuat tagihan, lalu mengembalikan alamat halaman bayarnya. */
export async function startCheckout(
  invitationId: string,
  userId: string,
): Promise<string> {
  const database = createSecretClient();
  const { data, error } = await database
    .rpc("payment_start", {
      target: invitationId,
      buyer: userId,
      price: currentPrice.amount,
      active_months: currentPrice.months,
      sandbox: isSandbox,
      valid_minutes: VALID_MINUTES,
    })
    .single<Payment>();
  if (error) throw new Error(error.message, { cause: error.hint });
  if (data.checkout_url) return data.checkout_url;

  const site = await getSiteUrl();
  const url = await createCheckout({
    orderId: data.id,
    amount: data.amount,
    itemName: `Undangan Invits ${data.months} bulan`,
    validUntil: new Date(data.valid_until),
    finishUrl: `${site}/dashboard/invitations/${invitationId}/terbitkan`,
    notificationUrl: `${site}/api/midtrans`,
  });
  const saved = await database.rpc("payment_attach", { payment: data.id, url });
  if (saved.error) throw new Error(saved.error.message);
  return url;
}

/**
 * Menanyakan status tagihan langsung ke Midtrans, lalu mencatatnya. Kabar dari
 * mana pun, termasuk dari Midtrans sendiri, hanya menjadi pemicu fungsi ini.
 * `null` kalau tagihannya tidak dikenal.
 */
export async function syncPayment(id: string): Promise<Payment | null> {
  const database = createSecretClient();
  const { data: payment, error } = await database
    .from("payments")
    .select(paymentColumns)
    .eq("id", id)
    .maybeSingle<Payment>();
  if (error) throw new Error(error.message);
  // Tagihan uji tidak bisa dicek lagi setelah memakai uang asli.
  if (!payment || payment.is_sandbox !== isSandbox) return payment;

  const result = await getMidtransStatus(id);
  const isOverdue = Date.parse(payment.valid_until) < Date.now();
  const status = result ? result.status : isOverdue ? "expired" : null;
  if (!status) return payment;

  const settled = await database
    .rpc("payment_settle", {
      payment: id,
      new_status: status,
      paid_amount: result ? result.amount : payment.amount,
      sandbox: isSandbox,
      payment_method: result?.method ?? null,
      transaction_id: result?.transactionId ?? null,
    })
    .single<Payment>();
  if (settled.error) throw new Error(settled.error.message);
  return settled.data;
}
