import type { Attendance, Wish, WishPage } from "@/types/invitation";
import { parseGuestName } from "./guest-name";
import { supabaseKey, supabaseUrl } from "./supabase/config";

// Dipanggil langsung dari browser tamu, bukan lewat server kita. Dengan begitu
// database melihat alamat internet tamu yang asli saat membatasi spam.

export type RsvpAnswer = {
  name: string;
  attendance: Attendance;
  guestCount: number;
  message: string;
};

type WishRow = Omit<Wish, "id"> & { id: string; created_at: string };

const PAGE_SIZE = 20;

async function callDatabase<T>(name: string, body: object): Promise<T> {
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: supabaseKey, "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message, { cause: result.hint });
  }
  return result;
}

/** Simpan jawaban, lalu kembalikan nomornya. Kode berasal dari link pribadi. */
export function submitRsvp(
  slug: string,
  senderKey: string,
  answer: RsvpAnswer,
  guestCode: string | null,
): Promise<string> {
  return callDatabase("submit_rsvp", {
    target_slug: slug,
    sender_key: senderKey,
    guest_name: answer.name,
    attendance: answer.attendance,
    guest_count: answer.guestCount,
    message: answer.message,
    ...(guestCode && { guest_code: guestCode }),
  });
}

export async function getWishes(
  slug: string,
  after?: WishPage["next"],
): Promise<WishPage> {
  const rows = await callDatabase<WishRow[]>("get_public_wishes", {
    target_slug: slug,
    before_at: after?.createdAt ?? null,
    before_id: after?.id ?? null,
  });
  const page = rows.slice(0, PAGE_SIZE);
  const last = page.at(-1);
  return {
    wishes: page.map(({ id, name, attendance, message }) => ({
      id,
      name: parseGuestName(name) ?? "Tamu",
      attendance,
      message,
    })),
    next:
      last && rows.length > PAGE_SIZE
        ? { createdAt: last.created_at, id: last.id }
        : null,
  };
}
