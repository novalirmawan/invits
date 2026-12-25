import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuestForm } from "@/components/dashboard/guest-form";
import { GuestList } from "@/components/dashboard/guest-list";
import { GuestMessageForm } from "@/components/dashboard/guest-message-form";
import { textLinkClass } from "@/components/form-styles";
import { defaultGuestMessage, guestLink } from "@/lib/guest-message";
import { getLiveStatus } from "@/lib/invitation-status";
import {
  getMyGuestMessage,
  getMyGuests,
  getMyInvitation,
  getMyInvitationContent,
} from "@/lib/invitations";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "Tamu | Invits" };

const defaultGroups = ["Keluarga", "Teman", "Kantor", "Tetangga"];

export default async function GuestsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/tamu">) {
  const { id } = await params;
  const [invitation, content, guests, savedMessage, siteUrl] =
    await Promise.all([
      getMyInvitation(id),
      getMyInvitationContent(id),
      getMyGuests(id),
      getMyGuestMessage(id),
      getSiteUrl(),
    ]);
  if (!invitation || !content || !guests) notFound();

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
    <div className="mt-6 max-w-2xl">
      <p className="text-stone-600">
        Daftar ini hanya bisa dilihat oleh Anda.
      </p>
      <GuestForm invitationId={id} groupSuggestions={suggestions} />
      <GuestMessageForm
        invitationId={id}
        message={message}
        defaultMessage={defaultMessage}
        example={{
          name: example.name,
          link: guestLink(invitationUrl, example),
        }}
      />
      {!isLive && guests.length > 0 && (
        <div className="mt-8 rounded-lg bg-minimalis-kabut p-4">
          <p>
            Undangan belum bisa dibuka tamu, jadi tombol Kirim belum tersedia.
          </p>
          <Link
            href={`/dashboard/invitations/${id}/terbitkan`}
            className={textLinkClass}
          >
            Buka halaman Terbitkan
          </Link>
        </div>
      )}
      <GuestList
        guests={guests}
        groups={usedGroups}
        groupSuggestions={suggestions}
        sending={isLive ? { invitationUrl, message } : null}
      />
    </div>
  );
}
