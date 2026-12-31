import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivateLink } from "@/components/dashboard/activate-link";
import { PublishButton } from "@/components/dashboard/publish-button";
import {
  cardClass,
  cardTitleClass,
  noticeClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { CopyButton } from "@/components/invitation/copy-button";
import { getMissingItems } from "@/lib/build-invitation";
import { formatDateTime } from "@/lib/format-date";
import { formatTimeLeft, getLiveStatus } from "@/lib/invitation-status";
import {
  getMyInvitation,
  getMyInvitationSource,
  hasUsedTrial,
  type InvitationSummary,
} from "@/lib/invitations";
import { getSiteUrl } from "@/lib/site-url";
import { getDemoThemeId } from "@/lib/theme-demo";
import { startTrial } from "../../actions";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Terbitkan | Invits" };

export default async function PublishPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/terbitkan">) {
  const { id } = await params;
  const [invitation, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    getDemoThemeId(id),
  ]);
  if (!invitation || demoThemeId) notFound();

  const now = new Date().getTime();
  const status = getLiveStatus(invitation, now);
  const url = `${await getSiteUrl()}/${invitation.slug}`;

  return (
    <div className="max-w-2xl">
      <PageIntro title="Terbitkan" />
      <div className={`${cardClass} mt-6 space-y-5`}>
        {status === "draft" && <Draft invitation={invitation} url={url} />}
        {(status === "trial" || status === "active") && (
          <>
            <h2 className={cardTitleClass}>Undangan Anda sudah terbit</h2>
            <p>
              {status === "trial" ? "Uji coba" : "Masa aktif"} tersisa{" "}
              <strong>{formatTimeLeft(invitation.expiresAt!, now)}</strong>,
              sampai {formatDateTime(invitation.expiresAt!, "Asia/Jakarta")}.
            </p>
            <div className={noticeClass}>
              <p className="font-semibold break-words select-all">{url}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
                <CopyButton
                  text={url}
                  label="Salin Link"
                  className={secondaryButtonClass}
                />
                <a
                  // Tanpa domain, supaya tetap di tab dan alamat yang sama.
                  href={`/${invitation.slug}`}
                  className={textLinkClass}
                >
                  Buka undangan
                </a>
              </div>
            </div>
            <p className="text-sm text-invits-redup">
              Untuk menyapa tamu dengan namanya, tambahkan{" "}
              <span className="break-words">?to=Nama+Tamu</span> di akhir link.
              Contoh: <span className="break-words">{url}?to=Budi+Santoso</span>
            </p>
            <p className="text-sm text-invits-redup">
              Perubahan yang Anda simpan langsung terlihat oleh tamu.
            </p>
            {status === "trial" && (
              <>
                <p>
                  Setelah uji coba habis, tamu tidak bisa membuka undangan
                  sampai diaktifkan admin. Data Anda tetap aman.
                </p>
                <ActivateLink title={invitation.title} url={url} />
              </>
            )}
          </>
        )}
        {status === "expired" && (
          <>
            <h2 className={cardTitleClass}>Masa aktif sudah habis</h2>
            <p>
              Tamu melihat pesan bahwa undangan sedang tidak aktif. Data Anda
              tetap aman dan bisa diedit. Setelah diaktifkan, undangan tampil
              lagi di link yang sama.
            </p>
            <ActivateLink title={invitation.title} url={url} />
          </>
        )}
        {status === "suspended" && (
          <>
            <h2 className={cardTitleClass}>Undangan dinonaktifkan admin</h2>
            <p>
              Tamu tidak bisa membukanya untuk sementara. Hubungi admin untuk
              informasi lebih lanjut.
            </p>
            <ActivateLink title={invitation.title} url={url} />
          </>
        )}
      </div>
    </div>
  );
}

async function Draft({
  invitation,
  url,
}: {
  invitation: InvitationSummary;
  url: string;
}) {
  const [source, isTrialUsed] = await Promise.all([
    getMyInvitationSource(invitation.id),
    hasUsedTrial(),
  ]);
  if (!source) notFound();

  const missing = getMissingItems(source).filter(
    ({ isRequired }) => isRequired,
  );
  if (missing.length > 0) {
    return (
      <>
        <h2 className={cardTitleClass}>Lengkapi dulu undangannya</h2>
        <ul>
          {missing.map(({ label, path }) => (
            <li key={label}>
              <Link
                href={`/dashboard/invitations/${invitation.id}${path}`}
                className={textLinkClass}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (isTrialUsed) {
    return (
      <>
        <h2 className={cardTitleClass}>Uji coba gratis sudah pernah dipakai</h2>
        <p>
          Uji coba hanya 1 kali untuk setiap akun. Untuk menerbitkan undangan
          ini, hubungi admin.
        </p>
        <ActivateLink title={invitation.title} url={url} />
      </>
    );
  }

  return (
    <>
      <h2 className={cardTitleClass}>Terbitkan gratis selama 3 hari</h2>
      <p>
        Undangan bisa langsung dibuka tamu di{" "}
        <strong className="break-words">{url}</strong>
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Uji coba hanya <strong>1 kali untuk setiap akun</strong>, dan waktunya
          berjalan sejak tombol ditekan.
        </li>
        <li>Isi undangan tetap bisa diubah setelah terbit.</li>
        <li>Siapa pun yang punya linknya bisa melihat undangan ini.</li>
      </ul>
      <PublishButton action={startTrial.bind(null, invitation.id)} />
    </>
  );
}
