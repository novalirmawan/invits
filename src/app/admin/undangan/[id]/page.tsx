import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivationForm } from "@/components/admin/activation-form";
import { SuspendForm } from "@/components/admin/suspend-form";
import {
  cardClass,
  cardTitleClass,
  noticeClass,
  textLinkClass,
} from "@/components/form-styles";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { currentPrice } from "@/data/price";
import { activeMonths, extendExpiry, KEEP_EXPIRY } from "@/lib/active-period";
import {
  type ActivationLogRow,
  getActivationLog,
  getAdminInvitation,
  requireAdmin,
} from "@/lib/admin";
import { formatDateTime } from "@/lib/format-date";
import { describeStatus, getLiveStatus } from "@/lib/invitation-status";
import { themes } from "@/themes";
import { activateInvitation, suspendInvitation } from "../../actions";

const formatWib = (iso: string) => formatDateTime(iso, "Asia/Jakarta");

export default async function AdminInvitationPage({
  params,
}: PageProps<"/admin/undangan/[id]">) {
  const { id } = await params;
  const [invitation, log] = await Promise.all([
    getAdminInvitation(id),
    getActivationLog(id),
    requireAdmin(),
  ]);
  if (!invitation) notFound();

  const now = new Date().getTime();
  const { expiresAt } = invitation;
  const status = getLiveStatus(invitation, now);
  const isLive = status === "trial" || status === "active";
  const hasTimeLeft = expiresAt !== null && Date.parse(expiresAt) > now;
  const periods = [
    ...(status === "suspended" && hasTimeLeft
      ? [
          {
            value: KEEP_EXPIRY,
            label: "Lanjutkan sisa waktu",
            until: formatWib(expiresAt),
          },
        ]
      : []),
    ...activeMonths.map((months) => ({
      value: String(months),
      label: `${hasTimeLeft ? "Tambah " : ""}${months} bulan`,
      until: formatWib(extendExpiry(expiresAt, months, now)),
    })),
  ];

  return (
    <>
      <Link href="/admin" className={textLinkClass}>
        Semua undangan
      </Link>
      <h1 className="mt-2 mb-3 font-invits-serif text-4xl leading-tight font-semibold wrap-anywhere text-invits-cokelat-tua lining-nums">
        {invitation.title}
      </h1>
      <StatusBadge status={status}>
        {describeStatus(invitation, now)}
      </StatusBadge>

      <dl className={`${cardClass} mt-5 space-y-3`}>
        <Detail label="Link">
          {isLive ? (
            <a
              href={`/${invitation.slug}`}
              target="_blank"
              rel="noopener"
              className={`${textLinkClass} max-w-full gap-2`}
            >
              <span className="min-w-0 wrap-anywhere">/{invitation.slug}</span>
              <ExternalLink aria-hidden className="size-4 shrink-0" />
              <span className="sr-only">(buka undangan di tab baru)</span>
            </a>
          ) : (
            `/${invitation.slug}`
          )}
        </Detail>
        <Detail label="Pemilik">
          {invitation.ownerName && (
            <span className="block">{invitation.ownerName}</span>
          )}
          <span className="select-all">{invitation.ownerEmail}</span>
        </Detail>
        <Detail label="Tema">
          {themes.find(({ slug }) => slug === invitation.themeId)?.name ??
            invitation.themeId}
        </Detail>
        <Detail label="Dibuat">{formatWib(invitation.createdAt)}</Detail>
        {expiresAt && (
          <Detail label={hasTimeLeft ? "Aktif sampai" : "Berakhir"}>
            {formatWib(expiresAt)}
          </Detail>
        )}
      </dl>

      <section className={`${cardClass} mt-5`}>
        <h2 className={cardTitleClass}>
          {isLive ? "Perpanjang masa aktif" : "Aktifkan undangan"}
        </h2>
        {invitation.isPublishable ? (
          <ActivationForm
            title={invitation.title}
            action={activateInvitation.bind(null, invitation.id, expiresAt)}
            periods={periods}
            // Undangan baru. Saat memperpanjang, admin memilih sendiri.
            defaultPeriod={
              status === "active" || status === "suspended"
                ? undefined
                : String(currentPrice.months)
            }
            buttonLabel={isLive ? "Perpanjang" : "Aktifkan Undangan"}
          />
        ) : (
          <p className={`${noticeClass} mt-4`}>
            Belum bisa diaktifkan, karena nama mempelai atau acaranya belum
            diisi. Minta pelanggan melengkapinya dulu.
          </p>
        )}
      </section>

      {isLive && (
        <section className={`${cardClass} mt-5`}>
          <h2 className={cardTitleClass}>Nonaktifkan</h2>
          <p className="mt-2">
            Tamu tidak bisa membuka undangan sampai Anda mengaktifkannya lagi.
            Data pelanggan tidak dihapus, dan masa aktifnya tetap berjalan.
          </p>
          <SuspendForm
            title={invitation.title}
            action={suspendInvitation.bind(null, invitation.id)}
          />
        </section>
      )}

      <section className={`${cardClass} mt-5`}>
        <h2 className={cardTitleClass}>Riwayat</h2>
        {log.length > 0 ? (
          <ol className="mt-3 divide-y divide-invits-garis">
            {log.map((row) => (
              <li key={row.id} className="py-3">
                <p>{describeChange(row)}</p>
                <p className="text-sm wrap-anywhere text-invits-redup">
                  {formatWib(row.created_at)}, oleh{" "}
                  {row.actor
                    ? row.actor.full_name || "akun tanpa nama"
                    : row.payment_id
                      ? "pembayaran otomatis"
                      : "database"}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-invits-redup">Belum ada perubahan.</p>
        )}
      </section>
    </>
  );
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="sm:grid sm:grid-cols-[9rem_1fr] sm:items-baseline sm:gap-4">
      <dt className="text-sm text-invits-redup">{label}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  );
}

function describeChange(row: ActivationLogRow): string {
  if (row.new_status === "suspended") return "Dinonaktifkan";
  const until = row.new_expires_at
    ? ` sampai ${formatWib(row.new_expires_at)}`
    : "";
  if (row.is_trial) return `Uji coba dimulai${until}`;
  if (row.old_status === "suspended") return `Diaktifkan lagi${until}`;
  if (row.old_status === "published") return `Masa aktif diubah${until}`;
  return `Diaktifkan${until}`;
}
