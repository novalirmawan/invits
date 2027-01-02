import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuestForm } from "@/components/dashboard/guest-form";
import { GuestImport } from "@/components/dashboard/guest-import";
import { GuestList } from "@/components/dashboard/guest-list";
import { GuestMessageForm } from "@/components/dashboard/guest-message-form";
import { ShareLink } from "@/components/dashboard/share-link";
import { defaultGuestMessage, guestLink } from "@/lib/guest-message";
import { getLiveStatus } from "@/lib/invitation-status";
import {
  getMyGuestMessage,
  getMyGuests,
  getMyInvitation,
  getMyInvitationContent,
} from "@/lib/invitations";
import { getSiteUrl } from "@/lib/site-url";
import { getDemoThemeId } from "@/lib/theme-demo";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "Tamu & Bagikan | Invits" };

const defaultGroups = ["Keluarga", "Teman", "Kantor", "Tetangga"];

export default async function GuestsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/tamu">) {
  const { id } = await params;
  const [invitation, content, guests, savedMessage, siteUrl, demoThemeId] =
    await Promise.all([
      getMyInvitation(id),
      getMyInvitationContent(id),
      getMyGuests(id),
      getMyGuestMessage(id),
      getSiteUrl(),
      getDemoThemeId(id),
    ]);
  if (!invitation || !content || !guests || demoThemeId) notFound();

  const usedGroups = [
    ...new Set(guests.map(({ group }) => group).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b, "id"));
  const suggestions = [...new Set([...usedGroups, ...defaultGroups])];

  const status = getLiveStatus(invitation, new Date().getTime());
  const isLive = status === "trial" || status === "active";
  const invitationUrl = `${siteUrl}/${invitation.slug}`;
  const defaultMessage = defaultGuestMessage(content);
  const message = savedMessage ?? defaultMessage;
  const example = guests[0] ?? { name: "Budi Santoso", code: "contoh12" };

  return (
    <div className="max-w-2xl space-y-5">
      <PageIntro title="Tamu & Bagikan">
        Bagikan satu link untuk semua, atau tulis nama tamu lalu kirim satu per
        satu. Daftar tamu hanya bisa dilihat oleh Anda.
      </PageIntro>
      <ShareLink
        invitationId={id}
        slug={invitation.slug}
        url={invitationUrl}
        isDraft={status === "draft"}
        isLive={isLive}
      />
      <GuestForm invitationId={id} groupSuggestions={suggestions} />
      <GuestImport invitationId={id} guests={guests} />
      <GuestMessageForm
        invitationId={id}
        message={message}
        defaultMessage={defaultMessage}
        example={{
          name: example.name,
          link: guestLink(invitationUrl, example),
        }}
      />
      <GuestList
        guests={guests}
        downloadHref={`/dashboard/invitations/${id}/tamu/unduh`}
        groups={usedGroups}
        groupSuggestions={suggestions}
        sending={isLive ? { invitationUrl, message } : null}
      />
    </div>
  );
}
