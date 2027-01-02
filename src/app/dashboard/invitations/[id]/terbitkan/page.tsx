import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivateLink } from "@/components/dashboard/activate-link";
import { Activation } from "@/components/dashboard/activation";
import { DeleteInvitation } from "@/components/dashboard/delete-invitation";
import { PaymentHistory } from "@/components/dashboard/payment-history";
import { PreviewFrame } from "@/components/dashboard/preview-frame";
import { PublishButton } from "@/components/dashboard/publish-button";
import {
  cardClass,
  cardTitleClass,
  noticeClass,
  primaryButtonClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { CopyButton } from "@/components/invitation/copy-button";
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

export const metadata: Metadata = { title: "Periksa & terbitkan | Invits" };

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
  const preview = (
    <section className="mt-6" aria-labelledby="judul-pratinjau">
      <h2 id="judul-pratinjau" className={cardTitleClass}>
        {isReady && isDraft ? "1. Periksa tampilannya" : "Pratinjau"}
      </h2>
      <p className="mt-1 text-invits-redup">
        Tekan <strong>Buka Undangan</strong> dan gulir sampai bawah.
        {!isReady && " Nama yang kosong diganti contoh untuk sementara."}
        {isDraft && " Baru Anda yang bisa melihatnya."}
      </p>
      {isReady && isDraft && <OptionalItems id={id} items={missing} />}
      <PreviewFrame url={`/dashboard/pratinjau/${id}/${invitation.themeId}`} />
    </section>
  );

  return (
    <div className="max-w-2xl">
      <PageIntro title={isDraft ? "Periksa & terbitkan" : "Link & masa aktif"}>
        {isDraft && isReady && (
          <>
            Sudah pernah diperiksa?{" "}
            <a href="#terbitkan" className="underline underline-offset-4">
              Langsung ke tombol Terbitkan
            </a>
          </>
        )}
      </PageIntro>
      {isDraft && isReady && preview}
      <div
        id="terbitkan"
        className={`${cardClass} mt-6 scroll-mt-24 space-y-5`}
      >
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
              Kirim ke Tamu
            </Link>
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
      {isDraft && isReady ? (
        <Link
          href={editorPath(id, "/amplop")}
          className={`${secondaryButtonClass} mt-6`}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Kembali
        </Link>
      ) : (
        preview
      )}
      <DeleteInvitation
        action={deleteInvitation.bind(null, id)}
        slug={invitation.slug}
        isLive={status === "trial" || status === "active"}
      />
    </div>
  );
}

/** Yang masih kosong tetapi tidak menahan undangan untuk terbit */
function OptionalItems({ id, items }: { id: string; items: MissingItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className={`${noticeClass} mt-4`}>
      <p className="font-semibold">Masih kosong, tetapi tidak wajib</p>
      <ul>
        {items.map(({ label, path }) => (
          <li key={label}>
            <Link href={editorPath(id, path)} className={textLinkClass}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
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
      <h2 className={cardTitleClass}>2. Terbitkan gratis selama 3 hari</h2>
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
