import { cardClass, cardTitleClass } from "@/components/form-styles";
import { formatRupiah } from "@/data/price";
import { formatDateTime } from "@/lib/format-date";
import { getPaymentHistory } from "@/lib/payments";
import { PaymentBadge } from "./payment-badge";

const formatWib = (iso: string) => formatDateTime(iso, "Asia/Jakarta");

/** Hanya uang yang benar-benar diterima. Kosong kalau belum pernah membayar. */
export async function PaymentHistory({
  invitationId,
}: {
  invitationId: string;
}) {
  const payments = await getPaymentHistory(invitationId);
  if (payments.length === 0) return null;
  return (
    <section className={`${cardClass} mt-6`} aria-labelledby="judul-riwayat">
      <h2 id="judul-riwayat" className={cardTitleClass}>
        Riwayat pembayaran
      </h2>
      <ul className="mt-3 divide-y divide-invits-garis">
        {payments.map((payment) => (
          <li key={payment.id} className="py-4 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-lg font-semibold">
                {formatRupiah(payment.amount)}
              </p>
              <PaymentBadge {...payment} />
            </div>
            <p className="mt-1">
              {payment.months} bulan
              {payment.active_until &&
                `, aktif sampai ${formatWib(payment.active_until)}`}
            </p>
            <p className="mt-1 text-sm text-invits-redup">
              Dibayar {formatWib(payment.paid_at!)}
            </p>
            <p className="text-sm text-invits-redup">
              Nomor tagihan{" "}
              <span className="break-all select-all">{payment.id}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
