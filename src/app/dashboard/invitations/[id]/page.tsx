import { successClass } from "@/components/form-styles";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicsForm } from "@/components/dashboard/basics-form";
import { DeleteInvitation } from "@/components/dashboard/delete-invitation";
import {
  getCatalog,
  getMyCustomMusic,
  getMyInvitation,
} from "@/lib/invitations";
import { getLiveStatus } from "@/lib/invitation-status";
import { updateBasics } from "../actions";
import { deleteInvitation } from "../delete-action";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Info dasar | Invits" };

export default async function BasicsPage({
  params,
  searchParams,
}: PageProps<"/dashboard/invitations/[id]">) {
  const [{ id }, { baru, alamat }] = await Promise.all([params, searchParams]);
  const invitation = await getMyInvitation(id);
  if (!invitation) notFound();
  const [catalog, customMusic] = await Promise.all([
    getCatalog(invitation),
    getMyCustomMusic(id),
  ]);

  const status = getLiveStatus(invitation, new Date().getTime());

  return (
    <>
      {baru !== undefined && (
        <p role="status" className={`${successClass} mt-6 max-w-2xl`}>
          Undangan berhasil dibuat dan tersimpan sebagai draf. Hanya Anda yang
          bisa melihatnya. Lanjutkan dengan mengisi bagian Mempelai.
          {alamat === "diganti" &&
            ` Alamat yang Anda pilih sudah dipakai, jadi sementara kami pakai /${invitation.slug}. Anda bisa menggantinya di bawah.`}
        </p>
      )}
      <PageIntro title="Info dasar">
        Nama, alamat link, tema, dan musik undangan.
      </PageIntro>
      <BasicsForm
        action={updateBasics.bind(null, invitation.id)}
        invitation={invitation}
        customMusic={customMusic}
        {...catalog}
      />
      <DeleteInvitation
        action={deleteInvitation.bind(null, invitation.id)}
        slug={invitation.slug}
        isLive={status === "trial" || status === "active"}
      />
    </>
  );
}
