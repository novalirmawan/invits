import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivateLink } from "@/components/dashboard/activate-link";
import { Activation } from "@/components/dashboard/activation";
import { DeleteInvitation } from "@/components/dashboard/delete-invitation";
import { PaymentHistory } from "@/components/dashboard/payment-history";
import { PublishButton } from "@/components/dashboard/publish-button";
import {
  cardClass,
  cardTitleClass,
  primaryButtonClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { editorPath } from "@/lib/edit-steps";
import { getMissingItems, type MissingItem } from "@/lib/build-invitation";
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
import { deleteInvitation } from "../../delete-action";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = {
  title: "Terbitkan & Status Undangan | Invits",
};

export default async function PublishPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/terbitkan">) {
  const { id } = await params;
  const [invitation, source, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    getMyInvitationSource(id),
    getDemoThemeId(id),
  ]);
  if (!invitation || !source || demoThemeId) notFound();

  const now = new Date().getTime();
  const status = getLiveStatus(invitation, now);
  const url = `${await getSiteUrl()}/${invitation.slug}`;

  const missing = getMissingItems(source);
  const isReady = !missing.some(({ isRequired }) => isRequired);
  const isDraft = status === "draft";
  return (
    <div className="max-w-2xl">
      <PageIntro title={isDraft ? "Terbitkan" : "Status Undangan"}>
        {isDraft && isReady && (
          <>
            Belum melihat tampilannya?{" "}
            <Link
              href={editorPath(id, "/pratinjau")}
              className="underline underline-offset-4"
            >
              Buka Preview dulu
            </Link>
          </>
        )}
      </PageIntro>
      <div className={`${cardClass} mt-6 space-y-5`}>
        {isDraft && (
          <Draft invitation={invitation} url={url} missing={missing} />
        )}
        {(status === "trial" || status === "active") && (
          <>
            <h2 className={cardTitleClass}>Undangan Anda sudah terbit</h2>
            <p>
              {status === "trial" ? "Uji coba" : "Masa aktif"} tersisa{" "}
              <strong>{formatTimeLeft(invitation.expiresAt!, now)}</strong>,
              sampai {formatDateTime(invitation.expiresAt!, "Asia/Jakarta")}.
            </p>
            <Link
              href={editorPath(id, "/tamu")}
              className={`${primaryButtonClass} w-full sm:w-auto`}
            >
              Bagikan ke Tamu
            </Link>
            {status === "trial" && (
              <>
                <p>
                  Setelah uji coba habis, tamu tidak bisa membuka undangan
                  sampai diaktifkan. Data Anda tetap aman.
                </p>
                <Activation invitation={invitation} url={url} />
              </>
            )}
            {status === "active" && (
              <Activation invitation={invitation} url={url} isExtension />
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
            <Activation invitation={invitation} url={url} />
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
      <PaymentHistory invitationId={id} />
      {isDraft && (
        <Link
          href={editorPath(id, "/pratinjau")}
          className={`${secondaryButtonClass} mt-6`}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Kembali
        </Link>
      )}
      <DeleteInvitation
        action={deleteInvitation.bind(null, id)}
        slug={invitation.slug}
        isLive={status === "trial" || status === "active"}
      />
    </div>
  );
}

async function Draft({
  invitation,
  url,
  missing,
}: {
  invitation: InvitationSummary;
  url: string;
  missing: MissingItem[];
}) {
  const isTrialUsed = await hasUsedTrial();
  const required = missing.filter(({ isRequired }) => isRequired);
  if (required.length > 0) {
    return (
      <>
        <h2 className={cardTitleClass}>Lengkapi dulu undangannya</h2>
        <p>Setelah bagian ini terisi, tombol Terbitkan muncul di sini.</p>
        <ul>
          {required.map(({ label, path }) => (
            <li key={label}>
              <Link
                href={editorPath(invitation.id, path)}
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
          Uji coba hanya 1 kali untuk setiap akun. Aktifkan undangan ini supaya
          bisa dibuka tamu.
        </p>
        <Activation invitation={invitation} url={url} />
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
