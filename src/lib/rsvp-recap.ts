import "server-only";
import type { Attendance } from "@/types/invitation";
import { attendanceLabels } from "./attendance";
import { withMyInvitation } from "./invitations";
import { createClient } from "./supabase/server";

export type RsvpRow = {
  id: string;
  name: string;
  attendance: Attendance;
  guest_count: number;
  message: string;
  is_visible: boolean;
  created_at: string;
};

type Total = { answers: number; people: number };
export type RsvpTotals = Record<Attendance, Total>;

export const rsvpFilters = {
  semua: "Semua",
  ...attendanceLabels,
  disembunyikan: "Disembunyikan",
};
export type RsvpFilter = keyof typeof rsvpFilters;

export function isRsvpFilter(value: unknown): value is RsvpFilter {
  return typeof value === "string" && Object.hasOwn(rsvpFilters, value);
}

export const RSVPS_PER_PAGE = 30;
// Supabase mengirim paling banyak 1.000 baris untuk setiap permintaan.
const MAX_ROWS = 1000;

/** Jumlah jawaban per undangan. Undangan tanpa jawaban tidak ada di hasilnya. */
export async function getRsvpTotals(
  invitationIds: string[],
): Promise<Map<string, RsvpTotals>> {
  const totals = new Map<string, RsvpTotals>();
  if (invitationIds.length === 0) return totals;

  const supabase = await createClient();
  for (let start = 0; ; start += MAX_ROWS) {
    const { data, error } = await supabase
      .from("rsvps")
      .select("invitation_id, attendance, guest_count")
      .in("invitation_id", invitationIds)
      .order("id")
      .range(start, start + MAX_ROWS - 1)
      .overrideTypes<
        {
          invitation_id: string;
          attendance: Attendance;
          guest_count: number;
        }[],
        { merge: false }
      >();
    if (error) throw new Error(`RSVP gagal dihitung: ${error.message}`);

    for (const row of data) {
      let total = totals.get(row.invitation_id);
      if (!total) {
        total = {
          hadir: { answers: 0, people: 0 },
          "tidak-hadir": { answers: 0, people: 0 },
          ragu: { answers: 0, people: 0 },
        };
        totals.set(row.invitation_id, total);
      }
      total[row.attendance].answers += 1;
      total[row.attendance].people += row.guest_count;
    }
    if (data.length < MAX_ROWS) return totals;
  }
}

const COLUMNS =
  "id, name, attendance, guest_count, message, is_visible, created_at";

/** Semua jawaban, terbaru dulu. `null` kalau bukan milik akun ini. */
export function getAllMyRsvps(id: string): Promise<RsvpRow[] | null> {
  return withMyInvitation(id, async (supabase) => {
    const rows: RsvpRow[] = [];
    for (;;) {
      const { data, error } = await supabase
        .from("rsvps")
        .select(COLUMNS)
        .eq("invitation_id", id)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(rows.length, rows.length + MAX_ROWS - 1)
        .overrideTypes<RsvpRow[], { merge: false }>();
      if (error) throw new Error(`RSVP gagal dibaca: ${error.message}`);
      rows.push(...data);
      if (data.length < MAX_ROWS) return rows;
    }
  });
}

/** Satu halaman jawaban, terbaru dulu. `null` kalau bukan milik akun ini. */
export function getMyRsvps(
  id: string,
  filter: RsvpFilter,
  page: number,
): Promise<{ rows: RsvpRow[]; total: number } | null> {
  return withMyInvitation(id, async (supabase) => {
    let query = supabase
      .from("rsvps")
      .select(COLUMNS, { count: "exact" })
      .eq("invitation_id", id);
    if (filter === "disembunyikan") query = query.eq("is_visible", false);
    else if (filter !== "semua") query = query.eq("attendance", filter);

    const start = (page - 1) * RSVPS_PER_PAGE;
    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(start, start + RSVPS_PER_PAGE - 1)
      .overrideTypes<RsvpRow[], { merge: false }>();
    // PGRST103: halaman yang diminta melewati jawaban terakhir.
    if (error?.code === "PGRST103") return { rows: [], total: 0 };
    if (error) throw new Error(`RSVP gagal dibaca: ${error.message}`);
    return { rows: data, total: count ?? 0 };
  });
}
