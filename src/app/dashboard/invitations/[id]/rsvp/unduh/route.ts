import { notFound } from "next/navigation";
import { attendanceLabels } from "@/lib/attendance";
import { parseGuestName } from "@/lib/guest-name";
import { getMyInvitation } from "@/lib/invitations";
import { getAllMyRsvps } from "@/lib/rsvp-recap";
import { xlsxResponse } from "@/lib/xlsx";
import type { Attendance } from "@/types/invitation";

/** Semua RSVP untuk Excel. Hanya pemilik undangan yang bisa mengunduh. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/dashboard/invitations/[id]/rsvp/unduh">,
) {
  const { id } = await params;
  const [invitation, rows] = await Promise.all([
    getMyInvitation(id),
    getAllMyRsvps(id),
  ]);
  if (!invitation || !rows) notFound();

  const labels = Object.entries(attendanceLabels) as [Attendance, string][];
  return xlsxResponse(`RSVP ${invitation.slug}`, [
    {
      name: "RSVP",
      columns: [
        { title: "Nama", width: 32 },
        { title: "Kehadiran", width: 14 },
        { title: "Jumlah orang", width: 14 },
        { title: "Ucapan", width: 60 },
        { title: "Keterangan", width: 28 },
        { title: "Waktu (WIB)", width: 18 },
      ],
      rows: rows.map((row) => [
        parseGuestName(row.name) ?? "Tamu",
        attendanceLabels[row.attendance],
        row.guest_count,
        row.message,
        row.is_visible ? null : "Ucapan disembunyikan dari tamu",
        new Date(row.created_at),
      ]),
    },
    {
      name: "Ringkasan",
      columns: [
        { title: "Kehadiran", width: 16 },
        { title: "Jawaban", width: 12 },
        { title: "Jumlah orang", width: 14 },
      ],
      rows: labels.map(([attendance, label]) => {
        const answers = rows.filter((row) => row.attendance === attendance);
        return [
          label,
          answers.length,
          answers.reduce((sum, row) => sum + row.guest_count, 0),
        ];
      }),
    },
  ]);
}
