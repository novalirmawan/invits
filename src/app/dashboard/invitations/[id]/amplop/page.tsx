import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GiftsForm } from "@/components/dashboard/gifts-form";
import { getMyGifts } from "@/lib/invitations";
import { updateGifts } from "../../actions";

export const metadata: Metadata = { title: "Amplop digital | Invits" };

export default async function GiftsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/amplop">) {
  const { id } = await params;
  const gifts = await getMyGifts(id);
  if (!gifts) notFound();
  return (
    <>
      <p className="mt-6 text-stone-600">
        Tidak wajib. Tambahkan rekening, e-wallet, atau alamat kirim kado. Kalau
        kosong, bagian ini tidak tampil di undangan. Siapa pun yang membuka
        undangan bisa melihat isinya.
      </p>
      <GiftsForm
        action={updateGifts.bind(null, id)}
        gifts={gifts}
        next={{
          href: `/dashboard/invitations/${id}/pratinjau`,
          label: "Pratinjau",
        }}
      />
    </>
  );
}
