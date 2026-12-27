import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventsForm } from "@/components/dashboard/events-form";
import { getMyEvents } from "@/lib/invitations";
import { updateEvents } from "../../actions";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Acara | Invits" };

export default async function EventsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/acara">) {
  const { id } = await params;
  const events = await getMyEvents(id);
  if (!events) notFound();
  return (
    <>
      <PageIntro title="Jadwal acara">
        Tambahkan akad, resepsi, atau acara lain. Di undangan, urutannya
        mengikuti waktu acara.
      </PageIntro>
      <EventsForm
        action={updateEvents.bind(null, id)}
        events={events}
        next={{
          href: `/dashboard/invitations/${id}/foto`,
          label: "Foto",
        }}
      />
    </>
  );
}
