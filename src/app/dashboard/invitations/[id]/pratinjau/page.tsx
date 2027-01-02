import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/dashboard/page-intro";
import { PreviewFrame } from "@/components/dashboard/preview-frame";
import {
  cardClass,
  cardTitleClass,
  noticeClass,
  primaryButtonClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { getMissingItems, type MissingItem } from "@/lib/build-invitation";
import { contentSteps, editorPath } from "@/lib/edit-steps";
import { getLiveStatus, type LiveStatus } from "@/lib/invitation-status";
import { getMyInvitation, getMyInvitationSource } from "@/lib/invitations";
import { getDemoThemeId } from "@/lib/theme-demo";

export const metadata: Metadata = { title: "Preview | Invits" };

export default async function PreviewStepPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/pratinjau">) {
  const { id } = await params;
  const [invitation, source, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    getMyInvitationSource(id),
    getDemoThemeId(id),
  ]);
  if (!invitation || !source) notFound();

  const isDemo = demoThemeId !== null;
  const status = getLiveStatus(invitation, new Date().getTime());
  const missing = getMissingItems(source);
  const required = missing.filter(({ isRequired }) => isRequired);
  // Di demo, foto yang kosong diisi gambar contoh.
  const optional = isDemo
    ? []
    : missing.filter(({ isRequired }) => !isRequired);

  return (
    <div className="max-w-2xl">
      <PageIntro title="Preview">
        Tekan <strong>Buka Undangan</strong> dan gulir sampai bawah.
        {status === "draft" && !isDemo && " Baru Anda yang bisa melihatnya."}
      </PageIntro>
      {required.length > 0 && (
        <MissingList
          id={id}
          title="Wajib, belum lengkap"
          items={required}
          note="Nama yang kosong diganti contoh untuk sementara."
        />
      )}
      {optional.length > 0 && (
        <MissingList
          id={id}
          title="Masih kosong, tetapi tidak wajib"
          items={optional}
        />
      )}
      <PreviewFrame url={`/dashboard/pratinjau/${id}/${invitation.themeId}`} />
      {isDemo ? (
        <a
          href={`/demo/${demoThemeId}?to=Budi+Santoso`}
          target="_blank"
          className={`${secondaryButtonClass} mt-6 w-full sm:w-auto`}
        >
          Buka Halaman Demo
          <ExternalLink aria-hidden className="size-4" />
          <span className="sr-only">(tab baru)</span>
        </a>
      ) : (
        <NextStep id={id} status={status} required={required} />
      )}
    </div>
  );
}

type MissingListProps = {
  id: string;
  title: string;
  items: MissingItem[];
  note?: string;
};

function MissingList({ id, title, items, note }: MissingListProps) {
  return (
    <div className={`${noticeClass} mt-5`}>
      <h3 className="font-semibold">{title}</h3>
      <ul>
        {items.map(({ label, path }) => (
          <li key={label}>
            <Link href={editorPath(id, path)} className={textLinkClass}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      {note && <p className="text-sm text-invits-redup">{note}</p>}
    </div>
  );
}

function getNextStep(status: LiveStatus, required: MissingItem[]) {
  if (status === "draft") {
    const step = contentSteps.find(({ path }) => path === required[0]?.path);
    return step
      ? {
          title: "Masih ada yang wajib diisi",
          text: "Lengkapi dulu, lalu undangan bisa diterbitkan.",
          path: step.path,
          label: `Isi ${step.label}`,
        }
      : {
          title: "Sudah sesuai?",
          text: "Terbitkan undangannya supaya bisa dibuka tamu. Isinya tetap bisa diubah setelah terbit.",
          path: "/terbitkan",
          label: "Lanjut ke Terbitkan",
        };
  }
  if (status === "trial" || status === "active") {
    return {
      title: "Undangan sudah terbit",
      text: "Perubahan yang Anda simpan langsung terlihat oleh tamu.",
      path: "/tamu",
      label: "Bagikan ke Tamu",
    };
  }
  return {
    title: "Tamu belum bisa membukanya",
    text: "Undangan sedang tidak aktif. Data Anda tetap aman.",
    path: "/terbitkan",
    label: "Lihat Status Undangan",
  };
}

type NextStepProps = Pick<MissingListProps, "id"> & {
  status: LiveStatus;
  required: MissingItem[];
};

function NextStep({ id, status, required }: NextStepProps) {
  const { title, text, path, label } = getNextStep(status, required);
  return (
    <section className={`${cardClass} mt-6`}>
      <h2 className={cardTitleClass}>{title}</h2>
      <p className="mt-2">{text}</p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {status === "draft" && (
          <Link
            href={editorPath(id, "/amplop")}
            className={`${secondaryButtonClass} max-sm:px-4`}
          >
            <ArrowLeft aria-hidden className="size-4" />
            Kembali
          </Link>
        )}
        <Link
          href={editorPath(id, path)}
          className={`${primaryButtonClass} grow gap-2 max-sm:px-4 sm:grow-0`}
        >
          {label}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
