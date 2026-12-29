import type { ReactNode } from "react";
import type { Invitation, WishPage } from "@/types/invitation";

/** Dari mana RSVP berasal. Contoh dan pratinjau tidak menyimpan jawaban. */
export type RsvpSource = WishPage &
  ({ mode: "demo" | "preview" } | { mode: "live"; slug: string; guestCode: Promise<string | null> });

/** Semua tema wajib menerima props yang sama ini. */
export type ThemeProps = {
  invitation: Invitation;
  /** Alamat file kalender, tanpa garis miring di akhir. Diikuti ID acara. */
  calendarPath: string;
  rsvp: RsvpSource;
  /** Berupa Promise karena nama baru diketahui saat link dibuka. */
  guestName: Promise<string | null>;
  /** Isi tambahan sebelum kredit Invits. Hanya dipakai halaman demo. */
  beforeCredit?: ReactNode;
};
