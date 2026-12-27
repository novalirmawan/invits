import { successClass } from "@/components/form-styles";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicsForm } from "@/components/dashboard/basics-form";
import {
  getCatalog,
  getMyCustomMusic,
  getMyInvitation,
} from "@/lib/invitations";
import { updateBasics } from "../actions";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Info dasar | Invits" };

export default async function BasicsPage({
  params,
  searchParams,
}: PageProps<"/dashboard/invitations/[id]">) {
  const [{ id }, { baru }] = await Promise.all([params, searchParams]);
  const invitation = await getMyInvitation(id);
  if (!invitation) notFound();
  const [catalog, customMusic] = await Promise.all([
    getCatalog(invitation),
    getMyCustomMusic(id),
  ]);

  return (
    <>
      {baru !== undefined && (
        <p role="status" className={`${successClass} mt-6 max-w-2xl`}>
          Undangan berhasil dibuat dan tersimpan sebagai draf. Hanya Anda yang
          bisa melihatnya. Lanjutkan dengan mengisi bagian Mempelai.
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
    </>
  );
}
