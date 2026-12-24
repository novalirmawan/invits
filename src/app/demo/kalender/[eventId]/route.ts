import { sampleInvitation } from "@/data/sample-invitation";
import { buildIcs } from "@/lib/calendar";

export function generateStaticParams() {
  return sampleInvitation.events.map(({ id }) => ({ eventId: id }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/demo/kalender/[eventId]">,
) {
  const { eventId } = await params;
  const event = sampleInvitation.events.find(({ id }) => id === eventId);
  if (!event) return new Response("Acara tidak ditemukan", { status: 404 });

  return new Response(
    buildIcs(sampleInvitation, event, `demo-${event.id}@invits`),
    {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `inline; filename="${event.id}.ics"`,
      },
    },
  );
}
