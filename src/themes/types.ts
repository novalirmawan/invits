import type { Invitation, Wish } from "@/types/invitation";

/** Semua tema wajib menerima props yang sama ini. */
export type ThemeProps = {
  invitation: Invitation;
  /** Alamat file kalender, tanpa garis miring di akhir. Diikuti ID acara. */
  calendarPath: string;
  /** `null` berarti RSVP dan ucapan tidak ditampilkan. */
  wishes: Wish[] | null;
  /** Berupa Promise karena nama baru diketahui saat link dibuka. */
  guestName: Promise<string | null>;
};
