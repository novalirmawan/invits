import { icsResponse } from "@/lib/calendar";
import { getThemeDemo } from "@/lib/theme-demo";
import { themes } from "@/themes";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/demo/kalender/[theme]/[eventId]">,
) {
  const { theme, eventId } = await params;
  const isKnown = themes.some(({ slug }) => slug === theme);
  return icsResponse(isKnown ? await getThemeDemo(theme) : null, eventId);
}
