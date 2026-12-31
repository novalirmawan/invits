import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GiftsForm } from "@/components/dashboard/gifts-form";
import { getStepFlow } from "@/lib/edit-progress";
import { getMyGifts } from "@/lib/invitations";
import { updateGifts } from "../../actions";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Amplop digital | Invits" };

export default async function GiftsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/amplop">) {
  const { id } = await params;
  const [gifts, flow] = await Promise.all([
    getMyGifts(id),
    getStepFlow(id, "/amplop"),
  ]);
  if (!gifts) notFound();
  return (
    <>
      <PageIntro title="Amplop digital">
        Tidak wajib. Tambahkan rekening, e-wallet, atau alamat kirim kado. Kalau
        kosong, bagian ini tidak tampil di undangan. Siapa pun yang membuka
        undangan bisa melihat isinya.
      </PageIntro>
      <GiftsForm
        action={updateGifts.bind(null, id)}
        gifts={gifts}
        flow={flow}
      />
    </>
  );
}
