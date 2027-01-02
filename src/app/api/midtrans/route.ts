import { syncPayment } from "@/lib/payments";

/**
 * Kabar dari Midtrans saat status pembayaran berubah. Isinya tidak dipercaya:
 * hanya nomor tagihannya yang dipakai, lalu statusnya ditanyakan ke Midtrans.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = body?.order_id;
  // Kabar percobaan dari dashboard Midtrans memakai nomor lain. Cukup diterima.
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) {
    return Response.json({ ok: true });
  }
  try {
    await syncPayment(id);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Kabar pembayaran gagal diproses:", id, error);
    // Midtrans mengirim ulang kabar yang dijawab gagal.
    return Response.json({ ok: false }, { status: 500 });
  }
}
