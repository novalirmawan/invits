import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PreviewFrame } from "@/components/dashboard/preview-frame";
import { textLinkClass } from "@/components/form-styles";
import { getMissingItems } from "@/lib/build-invitation";
import { getMyInvitation, getMyInvitationSource } from "@/lib/invitations";

export const metadata: Metadata = { title: "Pratinjau | Invits" };

export default async function PreviewStepPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/pratinjau">) {
  const { id } = await params;
  const [invitation, source] = await Promise.all([
    getMyInvitation(id),
    getMyInvitationSource(id),
  ]);
  if (!invitation || !source) notFound();

  const missing = getMissingItems(source);
  const previewUrl = `/dashboard/pratinjau/${id}/${invitation.themeId}`;
  return (
    <>
      <p className="mt-6 text-stone-600">
        Hanya Anda yang bisa melihat pratinjau ini. Isinya mengikuti perubahan
        yang sudah disimpan.
      </p>
      {missing.length > 0 && (
        <div className="mt-5 rounded-lg bg-minimalis-kabut p-4">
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
          <p className="text-sm text-stone-600">
            Nama yang kosong diganti contoh untuk sementara. Foto yang kosong
            tidak ditampilkan.
          </p>
        </div>
      )}
      <PreviewFrame url={previewUrl} />
      <Link
        href={`/dashboard/invitations/${id}/terbitkan`}
        className={`${textLinkClass} mt-4`}
      >
        Lanjut ke Terbitkan
      </Link>
    </>
  );
}
