import { icsResponse } from "@/lib/calendar";
import { getPublicInvitation } from "@/lib/public-invitation";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/[slug]/kalender/[eventId]">,
) {
  const { slug, eventId } = await params;
  const found = await getPublicInvitation(slug);
  return icsResponse(found?.invitation ?? null, eventId);
}
