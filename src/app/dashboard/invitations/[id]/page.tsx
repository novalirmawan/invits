import { ActionButton } from "@/components/admin/action-button";
import {
  cardClass,
  cardTitleClass,
  successClass,
} from "@/components/form-styles";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicsForm } from "@/components/dashboard/basics-form";
import { DeleteInvitation } from "@/components/dashboard/delete-invitation";
import {
  getCatalog,
  getMyCustomMusic,
  getMyInvitation,
  getMyMusicStart,
} from "@/lib/invitations";
import { getLiveStatus } from "@/lib/invitation-status";
import { getDemoThemeId } from "@/lib/theme-demo";
import { resetThemeDemo } from "@/app/admin/katalog/demo-actions";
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
  const [catalog, customMusic, musicStart, demoThemeId] = await Promise.all([
    getCatalog(invitation),
    getMyCustomMusic(id),
    getMyMusicStart(id),
    getDemoThemeId(id),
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
        {demoThemeId
          ? "Musik yang diputar di demo tema ini."
          : "Nama, alamat link, tema, dan musik undangan."}
      </PageIntro>
      <BasicsForm
        action={updateBasics.bind(null, invitation.id)}
        invitation={invitation}
        customMusic={customMusic}
        musicStart={musicStart}
        isDemo={demoThemeId !== null}
        {...catalog}
      />
      {demoThemeId ? (
        <section className={`${cardClass} mt-8 max-w-2xl`}>
          <h2 className={cardTitleClass}>Kembalikan ke contoh awal</h2>
          <p className="mt-2 text-invits-redup">
            Semua isian, foto, dan lagu di demo ini dihapus, lalu demonya
            memakai contoh bawaan lagi.
          </p>
          <ActionButton
            action={resetThemeDemo.bind(null, invitation.id)}
            label="Kembalikan ke Contoh Awal"
            subject={invitation.title}
            question="Hapus semua isian, foto, dan lagu di demo ini? Ini tidak bisa dibatalkan."
            isDanger
          />
        </section>
      ) : (
        <DeleteInvitation
          action={deleteInvitation.bind(null, invitation.id)}
          slug={invitation.slug}
          isLive={status === "trial" || status === "active"}
        />
      )}
    </>
  );
}
