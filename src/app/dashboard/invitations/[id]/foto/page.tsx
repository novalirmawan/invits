import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryForm } from "@/components/dashboard/gallery-form";
import { PhotoField } from "@/components/dashboard/photo-field";
import { getMyPhotos } from "@/lib/invitations";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Foto | Invits" };

export default async function PhotosPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/foto">) {
  const { id } = await params;
  const photos = await getMyPhotos(id);
  if (!photos) notFound();
  return (
    <div className="max-w-2xl">
      <PageIntro title="Foto">
        Foto langsung tersimpan setelah diunggah. Ukurannya dikecilkan otomatis,
        jadi tidak perlu diubah dulu.
      </PageIntro>
      <div className="mt-6 space-y-5">
        <PhotoField
          invitationId={id}
          slot="cover"
          label="Foto sampul"
          hint="Tampil di halaman pertama undangan. Kalau kosong, sampul hanya berisi tulisan."
          savedPath={photos.cover}
        />
        <PhotoField
          invitationId={id}
          slot="bride"
          label="Foto mempelai wanita"
          savedPath={photos.bride}
        />
        <PhotoField
          invitationId={id}
          slot="groom"
          label="Foto mempelai pria"
          savedPath={photos.groom}
        />
        <GalleryForm
          invitationId={id}
          savedPhotos={photos.gallery}
          next={{
            href: `/dashboard/invitations/${id}/amplop`,
            label: "Amplop",
          }}
        />
      </div>
    </div>
  );
}
