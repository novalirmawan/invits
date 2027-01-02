import Link from "next/link";
import { ActionButton } from "@/components/admin/action-button";
import { Pagination } from "@/components/admin/pagination";
import { FilterLink } from "@/components/dashboard/filter-link";
import { PaymentBadge } from "@/components/dashboard/payment-badge";
import { cardClass, textLinkClass } from "@/components/form-styles";
import { formatRupiah } from "@/data/price";
import { readPage, requireAdmin } from "@/lib/admin";
import {
  type AdminPayment,
  getMonthlyIncome,
  getUnresolvedPayments,
  listPayments,
  type PaymentFilter,
  paymentFilters,
} from "@/lib/admin-payments";
import { formatDateTime } from "@/lib/format-date";
import { recheckPayment } from "./actions";

const formatWib = (iso: string) => formatDateTime(iso, "Asia/Jakarta");

function isFilter(value: unknown): value is PaymentFilter {
  return typeof value === "string" && Object.hasOwn(paymentFilters, value);
}

export default async function PaymentsPage({
  searchParams,
}: PageProps<"/admin/pembayaran">) {
  // Pelanggan tidak boleh sampai membaca daftarnya, walau isinya miliknya.
  await requireAdmin();
  const query = await searchParams;
  const filter = isFilter(query.status) ? query.status : undefined;
  const page = readPage(query.halaman);
  const [{ payments, total }, unresolved, income] = await Promise.all([
    listPayments(filter, page),
    getUnresolvedPayments(),
    getMonthlyIncome(),
  ]);

  const link = (nextFilter: PaymentFilter | undefined, nextPage = 1) => {
    const next = new URLSearchParams();
    if (nextFilter) next.set("status", nextFilter);
    if (nextPage > 1) next.set("halaman", String(nextPage));
    return next.size > 0 ? `/admin/pembayaran?${next}` : "/admin/pembayaran";
  };

  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-tight font-semibold text-invits-cokelat-tua">
        Pembayaran
      </h1>
      <div className={`${cardClass} mt-5`}>
        <p className="text-sm text-invits-redup">Diterima bulan ini</p>
        <p className="text-2xl font-semibold text-invits-cokelat-tua">
          {formatRupiah(income.amount)}
        </p>
        <p className="mt-1 text-sm text-invits-redup">
          {income.count} pembayaran, belum dipotong biaya Midtrans. Pembayaran
          uji dan transfer lewat WhatsApp tidak dihitung.
        </p>
      </div>

      {unresolved.length > 0 && (
        <section className="mt-6" aria-labelledby="judul-selesaikan">
          <h2 id="judul-selesaikan" className="text-lg font-semibold">
            Perlu Anda selesaikan
          </h2>
          <p className="mt-1">
            Sudah lunas, tetapi undangannya sedang dinonaktifkan atau sudah
            dihapus. Aktifkan undangannya, atau kembalikan uangnya lewat
            dashboard Midtrans, lalu tekan Cek ke Midtrans.
          </p>
          <ul className="mt-3 space-y-3">
            {unresolved.map((payment) => (
              <PaymentRow key={payment.id} payment={payment} isUrgent />
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Saring pembayaran" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterLink href={link(undefined)} isCurrent={!filter} keepScroll>
              Semua
            </FilterLink>
          </li>
          {(Object.keys(paymentFilters) as PaymentFilter[]).map((key) => (
            <li key={key}>
              <FilterLink
                href={link(key)}
                isCurrent={key === filter}
                keepScroll
              >
                {paymentFilters[key].label}
              </FilterLink>
            </li>
          ))}
        </ul>
      </nav>

      {payments.length > 0 ? (
        <>
          <p className="mt-6 text-invits-redup">{total} tagihan</p>
          <ul className="mt-3 space-y-3">
            {payments.map((payment) => (
              <PaymentRow key={payment.id} payment={payment} />
            ))}
          </ul>
        </>
      ) : (
        <div className={`${cardClass} mt-6`}>
          <p>{filter ? "Tidak ada yang cocok." : "Belum ada pembayaran."}</p>
          {(filter || page > 1) && (
            <Link href="/admin/pembayaran" className={textLinkClass}>
              Tampilkan semua
            </Link>
          )}
        </div>
      )}
      <Pagination
        page={page}
        total={total}
        href={(nextPage) => link(filter, nextPage)}
      />
    </>
  );
}

function PaymentRow({
  payment,
  isUrgent,
}: {
  payment: AdminPayment;
  isUrgent?: boolean;
}) {
  const { id, invitation_id, invitation_title, paid_at } = payment;
  return (
    <li
      className={`rounded-3xl border bg-white p-5 ${isUrgent ? "border-red-300" : "border-invits-garis"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-semibold">{formatRupiah(payment.amount)}</p>
        <PaymentBadge {...payment} />
      </div>
      <p className="mt-2 wrap-anywhere">
        {invitation_id ? (
          <Link
            href={`/admin/undangan/${invitation_id}`}
            className={`${textLinkClass} max-w-full`}
          >
            {invitation_title}
          </Link>
        ) : (
          `${invitation_title} (undangan sudah dihapus)`
        )}
      </p>
      <p className="text-sm wrap-anywhere">
        {payment.payer
          ? payment.payer.full_name || "Tanpa nama"
          : "Akun sudah dihapus"}
        , {payment.months} bulan
      </p>
      <p className="mt-1 text-sm text-invits-redup">
        {paid_at
          ? `Dibayar ${formatWib(paid_at)}`
          : `Batas bayar ${formatWib(payment.valid_until)}`}
      </p>
      <p className="text-sm text-invits-redup">
        Nomor tagihan <span className="break-all select-all">{id}</span>
      </p>
      {payment.status !== "refunded" && (
        <ActionButton
          action={recheckPayment.bind(null, id)}
          label="Cek ke Midtrans"
          subject={`tagihan ${invitation_title}`}
        />
      )}
    </li>
  );
}
