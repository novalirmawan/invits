import "server-only";
import { ADMIN_PAGE_SIZE } from "./admin";
import { paymentColumns, type Payment } from "./payments";
import { createClient } from "./supabase/server";

export const paymentFilters = {
  lunas: { label: "Lunas", statuses: ["paid"] },
  menunggu: { label: "Menunggu", statuses: ["pending"] },
  batal: { label: "Tidak jadi", statuses: ["expired", "failed"] },
  kembali: { label: "Dikembalikan", statuses: ["refunded"] },
} as const;
export type PaymentFilter = keyof typeof paymentFilters;

export type AdminPayment = Payment & {
  /** Kosong kalau akunnya sudah dihapus */
  payer: { full_name: string } | null;
};

const adminColumns = `${paymentColumns}, payer:profiles(full_name)`;

/** Terbaru dulu. RLS hanya memberi daftar lengkap kepada admin. */
export async function listPayments(
  filter: PaymentFilter | undefined,
  page: number,
) {
  const supabase = await createClient();
  const start = (page - 1) * ADMIN_PAGE_SIZE;
  let query = supabase
    .from("payments")
    .select(adminColumns, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(start, start + ADMIN_PAGE_SIZE - 1);
  if (filter) query = query.in("status", paymentFilters[filter].statuses);
  const { data, count, error } = await query.overrideTypes<
    AdminPayment[],
    { merge: false }
  >();
  // PGRST103: nomor halamannya melewati halaman terakhir.
  if (error?.code === "PGRST103") return { payments: [], total: 0 };
  if (error) throw new Error(`Pembayaran gagal dibaca: ${error.message}`);
  return { payments: data, total: count ?? 0 };
}

type UnappliedRow = AdminPayment & {
  invitation: {
    log: {
      created_at: string;
      is_trial: boolean;
      actor_id: string | null;
      new_status: string;
    }[];
  } | null;
};

/**
 * Sudah lunas, tetapi undangannya tidak bisa diaktifkan otomatis. Dianggap
 * selesai setelah admin mengaktifkannya atau uangnya dikembalikan.
 */
export async function getUnresolvedPayments(): Promise<AdminPayment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(
      `${adminColumns}, invitation:invitations!payments_invitation_id_fkey(log:activation_log(created_at, is_trial, actor_id, new_status))`,
    )
    .eq("status", "paid")
    .is("applied_at", null)
    .order("created_at", { ascending: false })
    .limit(100)
    .overrideTypes<UnappliedRow[], { merge: false }>();
  if (error) throw new Error(`Pembayaran gagal dibaca: ${error.message}`);
  return data.filter(
    ({ invitation, paid_at }) =>
      !invitation?.log.some(
        (row) =>
          row.actor_id &&
          !row.is_trial &&
          row.new_status === "published" &&
          Date.parse(row.created_at) > Date.parse(paid_at!),
      ),
  );
}

/** Uang asli yang diterima sejak awal bulan ini menurut jam Jakarta. */
export async function getMonthlyIncome(): Promise<{
  amount: number;
  count: number;
}> {
  const local = new Date(Date.now() + 7 * 3_600_000);
  const monthStart = new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth()) - 7 * 3_600_000,
  );
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("amount")
    .eq("status", "paid")
    .eq("is_sandbox", false)
    .gte("paid_at", monthStart.toISOString());
  if (error) throw new Error(`Pembayaran gagal dibaca: ${error.message}`);
  return {
    amount: data.reduce((sum, row) => sum + row.amount, 0),
    count: data.length,
  };
}
