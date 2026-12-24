import type { ReactNode } from "react";
import type { Invitation } from "@/types/invitation";

/** Semua tema wajib menerima props yang sama ini. */
export type ThemeProps = {
  invitation: Invitation;
  /** Alamat file kalender, tanpa garis miring di akhir. Diikuti ID acara. */
  calendarPath: string;
  /** Nama tamu dikirim terpisah karena baru diketahui saat link dibuka. */
  guestName: ReactNode;
};
