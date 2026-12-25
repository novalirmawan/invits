import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/dashboard/content-form";
import { getMyInvitationContent } from "@/lib/invitations";
import { updateContent } from "../../actions";

export const metadata: Metadata = { title: "Mempelai | Invits" };

export default async function ContentPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/mempelai">) {
  const { id } = await params;
  const content = await getMyInvitationContent(id);
  if (!content) notFound();
  return (
    <>
      <p className="mt-6 text-stone-600">
        Boleh diisi sebagian dulu, lalu dilanjutkan nanti.
      </p>
      <ContentForm
        action={updateContent.bind(null, id)}
        content={content}
        next={{ href: `/dashboard/invitations/${id}/acara`, label: "Acara" }}
      />
    </>
  );
}
