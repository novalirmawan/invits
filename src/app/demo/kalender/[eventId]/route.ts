import { sampleInvitation } from "@/data/sample-invitation";
import { icsResponse } from "@/lib/calendar";

export function generateStaticParams() {
  return sampleInvitation.events.map(({ id }) => ({ eventId: id }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/demo/kalender/[eventId]">,
) {
  const { eventId } = await params;
  return icsResponse(sampleInvitation, eventId);
}
