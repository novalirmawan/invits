import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryForm } from "@/components/dashboard/gallery-form";
import { PhotoField } from "@/components/dashboard/photo-field";
import { getStepFlow } from "@/lib/edit-progress";
import { getMyPhotos } from "@/lib/invitations";
import { getDemoThemeId } from "@/lib/theme-demo";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Foto & Galeri | Invits" };

export default async function PhotosPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/foto">) {
  const { id } = await params;
  const [photos, demoThemeId, flow] = await Promise.all([
    getMyPhotos(id),
    getDemoThemeId(id),
    getStepFlow(id, "/foto"),
  ]);
  if (!photos) notFound();
  return (
    <div className="max-w-2xl">
      <PageIntro title="Foto & Galeri">
        Foto langsung tersimpan setelah diunggah. Ukurannya dikecilkan otomatis,
        jadi tidak perlu diubah dulu.
        {demoThemeId && " Yang kosong memakai gambar contoh bawaan."}
      </PageIntro>
      <div className="mt-6 space-y-5">
        <PhotoField
          invitationId={id}
          slot="cover"
          label="Foto sampul"
          hint={`Tampil di halaman pertama undangan.${demoThemeId ? "" : " Kalau kosong, sampul hanya berisi tulisan."}`}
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
          flow={flow}
        />
      </div>
    </div>
  );
}
