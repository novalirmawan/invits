import {
  checkPayment,
  startPayment,
} from "@/app/dashboard/invitations/payment-actions";
import { noticeClass, successClass } from "@/components/form-styles";
import { currentPrice, formatRupiah, priceText } from "@/data/price";
import { formatDateTime } from "@/lib/format-date";
import type { InvitationSummary } from "@/lib/invitations";
import { isSandbox } from "@/lib/midtrans";
import { canPayOnline, getLatestPayment, type Payment } from "@/lib/payments";
import { ActivateLink } from "./activate-link";
import { PayButton } from "./pay-button";
import { PaymentWatcher } from "./payment-watcher";

type Props = {
  invitation: InvitationSummary;
  url: string;
  /** Masih aktif, jadi membayar berarti memperpanjang */
  isExtension?: boolean;
};

/** Bayar QRIS, dengan WhatsApp admin sebagai cadangan. */
export async function Activation({ invitation, url, isExtension }: Props) {
  const { id, title } = invitation;
  if (!(await canPayOnline())) {
    return isExtension ? null : <ActivateLink title={title} url={url} />;
  }
  const payment = await getLatestPayment(id);
  // Statusnya tetap dicek setelah batas waktunya lewat, sampai ada kepastian.
  const isWaiting = payment?.status === "pending" && payment.checkout_url;
  const canContinue =
    isWaiting && Date.parse(payment.valid_until) > new Date().getTime();

  return (
    <div className="space-y-4">
      {payment && <LastPayment payment={payment} />}
      {isSandbox && (
        <p className={`${noticeClass} text-sm`}>
          <strong>Mode uji, hanya terlihat oleh admin.</strong> Jangan membayar
          dengan aplikasi bank atau e-wallet asli. Pakai simulator Midtrans.
        </p>
      )}
      {canContinue ? (
        <div className={`${noticeClass} space-y-4`}>
          <div>
            <p className="font-semibold">
              Menunggu pembayaran {formatRupiah(payment.amount)}
            </p>
            <p className="mt-1">
              Bayar sebelum{" "}
              {formatDateTime(payment.valid_until, "Asia/Jakarta")}. Setelah
              lunas, halaman ini berganti sendiri.
            </p>
          </div>
          <PayButton
            action={startPayment.bind(null, id)}
            label="Buka Halaman Bayar"
          />
          <PaymentWatcher check={checkPayment.bind(null, id)} />
        </div>
      ) : (
        <>
          <div>
            {isExtension && (
              <h3 className="text-lg font-semibold">Perpanjang masa aktif</h3>
            )}
            <p>
              <strong>{priceText}</strong>{" "}
              {isExtension
                ? "lagi. Sisa waktu Anda tidak hangus."
                : "untuk undangan ini. Semua fitur sudah termasuk, dan undangan aktif otomatis setelah lunas."}
            </p>
          </div>
          <PayButton
            action={startPayment.bind(null, id)}
            label={`${isExtension ? "Perpanjang" : "Bayar"} ${formatRupiah(currentPrice.amount)}`}
          />
          {isWaiting && <PaymentWatcher check={checkPayment.bind(null, id)} />}
        </>
      )}
      <p className="text-sm text-invits-redup">
        Bayar dengan QRIS dari aplikasi bank atau e-wallet apa pun. Kalau
        membayar dari HP ini, simpan gambar QR-nya, lalu pilih dari galeri di
        aplikasi pembayaran.
      </p>
      <ActivateLink title={title} url={url} isBackup />
    </div>
  );
}

function LastPayment({ payment }: { payment: Payment }) {
  if (payment.status === "paid" && payment.applied_at) {
    return (
      <p role="status" className={successClass}>
        Pembayaran {formatRupiah(payment.amount)} sudah kami terima pada{" "}
        {formatDateTime(payment.paid_at!, "Asia/Jakarta")}. Terima kasih!
      </p>
    );
  }
  if (payment.status === "paid") {
    return (
      <p role="status" className={noticeClass}>
        Pembayaran {formatRupiah(payment.amount)} sudah kami terima, tetapi
        undangannya belum bisa diaktifkan otomatis. Hubungi admin untuk
        menyelesaikannya.
      </p>
    );
  }
  if (payment.status === "expired" || payment.status === "failed") {
    return (
      <p className="text-sm text-invits-redup">
        Tagihan sebelumnya{" "}
        {payment.status === "expired" ? "sudah lewat waktu" : "dibatalkan"}.
        Silakan buat yang baru.
      </p>
    );
  }
  return null;
}
