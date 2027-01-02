import "server-only";

const serverKey = process.env.MIDTRANS_SERVER_KEY ?? "";

export const hasMidtransKey = Boolean(serverKey);

/** Mode uji tanpa uang asli, kecuali sengaja diubah di Vercel. */
export const isSandbox = process.env.MIDTRANS_MODE !== "production";

const host = isSandbox ? "sandbox.midtrans.com" : "midtrans.com";

async function callMidtrans(url: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      authorization: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
      ...init.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = await response.json().catch(() => null);
  return { httpStatus: response.status, body };
}

type Bill = {
  orderId: string;
  amount: number;
  itemName: string;
  validUntil: Date;
  /** Halaman yang dibuka setelah membayar */
  finishUrl: string;
  /** Alamat yang dikabari Midtrans saat statusnya berubah */
  notificationUrl: string;
};

/** "2027-01-05 14:30:00 +0700" */
function toMidtransTime(date: Date): string {
  const local = new Date(date.getTime() + 7 * 3_600_000).toISOString();
  return `${local.slice(0, 10)} ${local.slice(11, 19)} +0700`;
}

/** Membuat halaman bayar QRIS di Midtrans, lalu mengembalikan alamatnya. */
export async function createCheckout(bill: Bill): Promise<string> {
  const now = new Date();
  const minutesLeft = Math.floor(
    (bill.validUntil.getTime() - now.getTime()) / 60_000,
  );
  const { httpStatus, body } = await callMidtrans(
    `https://app.${host}/snap/v1/transactions`,
    {
      method: "POST",
      // Nama dan email pelanggan sengaja tidak dikirim.
      body: JSON.stringify({
        transaction_details: {
          order_id: bill.orderId,
          gross_amount: bill.amount,
        },
        item_details: [
          { name: bill.itemName, price: bill.amount, quantity: 1 },
        ],
        enabled_payments: ["other_qris"],
        expiry: {
          start_time: toMidtransTime(now),
          unit: "minutes",
          duration: Math.max(1, minutesLeft),
        },
        callbacks: { finish: bill.finishUrl },
      }),
      headers: { "x-override-notification": bill.notificationUrl },
    },
  );
  const url = body?.redirect_url;
  if (typeof url !== "string" || !url.startsWith(`https://app.${host}/`)) {
    const reason = [body?.error_messages].flat().filter(Boolean).join(", ");
    throw new Error(`Midtrans menjawab ${httpStatus}: ${reason}`);
  }
  return url;
}

export type MidtransStatus = {
  /** `null` kalau belum ada kepastian */
  status: "paid" | "expired" | "failed" | "refunded" | null;
  amount: number;
  method: string | null;
  transactionId: string | null;
};

/** `null` kalau pelanggan belum memilih cara bayar, jadi belum tercatat. */
export async function getMidtransStatus(
  orderId: string,
): Promise<MidtransStatus | null> {
  const { httpStatus, body } = await callMidtrans(
    `https://api.${host}/v2/${encodeURIComponent(orderId)}/status`,
  );
  if (String(body?.status_code) === "404") return null;
  if (!body?.transaction_status) {
    throw new Error(
      `Midtrans menjawab ${httpStatus}: ${body?.status_message ?? ""}`,
    );
  }
  if (body.order_id !== orderId || (body.currency ?? "IDR") !== "IDR") {
    throw new Error("Jawaban Midtrans bukan untuk tagihan ini");
  }
  return {
    status: toStatus(body.transaction_status, body.fraud_status),
    amount: Number(body.gross_amount),
    method: body.payment_type ?? null,
    transactionId: body.transaction_id ?? null,
  };
}

function toStatus(status: string, fraud?: string): MidtransStatus["status"] {
  switch (status) {
    case "settlement":
      return "paid";
    case "capture":
      return fraud === "accept" ? "paid" : null;
    case "expire":
      return "expired";
    case "cancel":
    case "failure":
      return "failed";
    case "refund":
      return "refunded";
    // "deny" masih bisa dicoba lagi oleh pelanggan, jadi ditunggu saja.
    default:
      return null;
  }
}
