import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PreviewFrame } from "@/components/dashboard/preview-frame";
import {
  noticeClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { getMissingItems } from "@/lib/build-invitation";
import { getMyInvitation, getMyInvitationSource } from "@/lib/invitations";
import { getDemoThemeId } from "@/lib/theme-demo";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Pratinjau | Invits" };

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

  // Di demo, foto yang kosong diisi gambar contoh.
  const missing = getMissingItems(source).filter(
    ({ isRequired }) => isRequired || !demoThemeId,
  );
  const previewUrl = `/dashboard/pratinjau/${id}/${invitation.themeId}`;
  return (
    <>
      <PageIntro title="Pratinjau">
        {!demoThemeId && "Hanya Anda yang bisa melihat pratinjau ini. "}
        Isinya mengikuti perubahan yang sudah disimpan.
      </PageIntro>
      {missing.length > 0 && (
        <div className={`${noticeClass} mt-5 max-w-2xl`}>
          <h2 className="font-semibold">Belum lengkap</h2>
          <ul>
            {missing.map(({ label, path, isRequired }) => (
              <li key={label}>
                <Link
                  href={`/dashboard/invitations/${id}${path}`}
                  className={textLinkClass}
                >
                  {label}
                </Link>
                {!isRequired && " (tidak wajib)"}
              </li>
            ))}
          </ul>
          <p className="text-sm text-invits-redup">
            Nama yang kosong diganti contoh untuk sementara.
            {!demoThemeId && " Foto yang kosong tidak ditampilkan."}
          </p>
        </div>
      )}
      <PreviewFrame url={previewUrl} />
      {demoThemeId ? (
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
        <Link
          href={`/dashboard/invitations/${id}/terbitkan`}
          className={`${secondaryButtonClass} mt-6 w-full sm:w-auto`}
        >
          Lanjut ke Terbitkan
        </Link>
      )}
    </>
  );
}
