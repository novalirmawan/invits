import { ActionButton } from "@/components/admin/action-button";
import { cardClass, cardTitleClass } from "@/components/form-styles";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicsForm } from "@/components/dashboard/basics-form";
import {
  getCatalog,
  getMyCustomMusic,
  getMyInvitation,
  getMyInvitationContent,
  getMyMusicStart,
} from "@/lib/invitations";
import { getStepFlow } from "@/lib/edit-progress";
import { getDemoThemeId } from "@/lib/theme-demo";
import { resetThemeDemo } from "@/app/admin/katalog/demo-actions";
import { updateBasics } from "../../actions";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Info dasar | Invits" };

export default async function BasicsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/info-dasar">) {
  const { id } = await params;
  const invitation = await getMyInvitation(id);
  if (!invitation) notFound();
  const [catalog, customMusic, musicStart, content, demoThemeId, flow] =
    await Promise.all([
      getCatalog(invitation),
      getMyCustomMusic(id),
      getMyMusicStart(id),
      getMyInvitationContent(id),
      getDemoThemeId(id),
      getStepFlow(id, "/info-dasar"),
    ]);

  return (
    <>
      <PageIntro title="Info dasar">
        {demoThemeId
          ? "Musik, kata pembuka, dan kata penutup di demo tema ini."
          : "Nama, alamat link, tema, musik, serta kata pembuka dan penutup."}
      </PageIntro>
      <BasicsForm
        action={updateBasics.bind(null, id)}
        invitation={invitation}
        customMusic={customMusic}
        musicStart={musicStart}
        words={content ?? undefined}
        flow={flow}
        isDemo={demoThemeId !== null}
        {...catalog}
      />
      {demoThemeId && (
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
      )}
    </>
  );
}
