import { notFound } from "next/navigation";
import { attendanceLabels } from "@/lib/attendance";
import { GUEST_COLUMNS } from "@/lib/guest-import";
import { guestLink } from "@/lib/guest-message";
import { getLiveStatus } from "@/lib/invitation-status";
import { getMyGuests, getMyInvitation } from "@/lib/invitations";
import { formatPhone } from "@/lib/phone";
import { getSiteUrl } from "@/lib/site-url";
import { xlsxResponse } from "@/lib/xlsx";

/** Daftar tamu untuk Excel. Hanya pemilik undangan yang bisa mengunduh. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/dashboard/invitations/[id]/tamu/unduh">,
) {
  const { id } = await params;
  const [invitation, guests, siteUrl] = await Promise.all([
    getMyInvitation(id),
    getMyGuests(id),
    getSiteUrl(),
  ]);
  if (!invitation || !guests) notFound();

  const status = getLiveStatus(invitation, Date.now());
  // Sebelum terbit, link-nya belum bisa dibuka tamu.
  const isLive = status === "trial" || status === "active";
  const invitationUrl = `${siteUrl}/${invitation.slug}`;

  return xlsxResponse(`Daftar tamu ${invitation.slug}`, [
    {
      name: "Daftar tamu",
      columns: [
        { title: GUEST_COLUMNS.name, width: 32 },
        { title: GUEST_COLUMNS.group, width: 18 },
        { title: GUEST_COLUMNS.phone, width: 20, isText: true },
        { title: "Status kirim", width: 16 },
        { title: "Jawaban", width: 16 },
        { title: "Jumlah orang", width: 14 },
        ...(isLive ? [{ title: "Link pribadi", width: 60 }] : []),
      ],
      rows: guests.map((guest) => [
        guest.name,
        guest.group,
        formatPhone(guest.phone),
        guest.isSent ? "Sudah dikirimi" : "Belum dikirimi",
        guest.answer ? attendanceLabels[guest.answer.attendance] : "Belum ada",
        guest.answer?.guestCount ?? null,
        ...(isLive ? [guestLink(invitationUrl, guest)] : []),
      ]),
    },
  ]);
}
