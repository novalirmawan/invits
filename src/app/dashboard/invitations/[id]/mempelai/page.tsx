import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/dashboard/content-form";
import { getStepFlow } from "@/lib/edit-progress";
import { getMyInvitationContent } from "@/lib/invitations";
import { updateContent } from "../../actions";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Mempelai | Invits" };

export default async function ContentPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/mempelai">) {
  const { id } = await params;
  const [content, flow] = await Promise.all([
    getMyInvitationContent(id),
    getStepFlow(id, "/mempelai"),
  ]);
  if (!content) notFound();
  return (
    <>
      <PageIntro title="Data mempelai">
        Boleh diisi sebagian dulu, lalu dilanjutkan nanti.
      </PageIntro>
      <ContentForm
        invitationId={id}
        action={updateContent.bind(null, id)}
        content={content}
        flow={flow}
      />
    </>
  );
}
