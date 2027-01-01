import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ComponentType, Suspense } from "react";
import { InvitationLoader } from "@/components/brand/logo-loader";
import { buildInvitation } from "@/lib/build-invitation";
import { parseGuestName } from "@/lib/guest-name";
import { getMyInvitationSource } from "@/lib/invitations";
import { completeDemo, getDemoThemeId } from "@/lib/theme-demo";
import type { ThemeProps } from "@/themes/types";

export const previewMetadata: Metadata = { title: "Pratinjau | Invits" };

type RouteProps = Pick<
  PageProps<"/dashboard/pratinjau/[id]/minimalis-elegan">,
  "params" | "searchParams"
>;
type Props = RouteProps & { themeId: string; Theme: ComponentType<ThemeProps> };

/** Isi pratinjau semua tema. Setiap tema punya halaman sendiri, supaya
 * browser hanya mengunduh huruf tema itu. */
export function PreviewPage(props: Props) {
  return (
    <Suspense fallback={<InvitationLoader themeId={props.themeId} />}>
      <Preview {...props} />
    </Suspense>
  );
}

async function Preview({ Theme, params, searchParams }: Props) {
  const { id } = await params;
  const [source, demoThemeId] = await Promise.all([
    getMyInvitationSource(id),
    getDemoThemeId(id),
  ]);
  if (!source) notFound();
  const invitation = buildInvitation(source);
  return (
    <Theme
      invitation={
        demoThemeId ? await completeDemo(invitation, demoThemeId) : invitation
      }
      calendarPath={`/dashboard/invitations/${id}/kalender`}
      rsvp={{ mode: "preview", wishes: [], next: null }}
      guestName={searchParams.then(({ to }) => parseGuestName(to))}
    />
  );
}
