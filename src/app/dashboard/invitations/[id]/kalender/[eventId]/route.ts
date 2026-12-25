import { buildInvitation } from "@/lib/build-invitation";
import { icsResponse } from "@/lib/calendar";
import { getMyInvitationSource } from "@/lib/invitations";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/dashboard/invitations/[id]/kalender/[eventId]">,
) {
  const { id, eventId } = await params;
  const source = await getMyInvitationSource(id);
  return icsResponse(source && buildInvitation(source), eventId);
}
