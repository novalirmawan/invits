import type { InvitationEvent, TimeZone } from "@/types/invitation";

const ZONE_LABEL: Record<TimeZone, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

/** Contoh: "Sabtu, 11 September 2027" */
export function formatDate(iso: string, timeZone: TimeZone): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone,
  }).format(new Date(iso));
}

/** Contoh: "Senin, 28 Desember 2026 pukul 17.45 WIB" */
export function formatDateTime(iso: string, timeZone: TimeZone): string {
  return `${formatDate(iso, timeZone)} pukul ${formatTime(iso, timeZone)} ${ZONE_LABEL[timeZone]}`;
}

function formatTime(iso: string, timeZone: TimeZone): string {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(new Date(iso));
}

/** Contoh: "09.00–10.30 WIB" atau "11.00 WIB sampai selesai" */
export function formatTimeRange(event: InvitationEvent): string {
  const { startsAt, endsAt, timeZone } = event;
  const start = formatTime(startsAt, timeZone);
  const zone = ZONE_LABEL[timeZone];
  return endsAt
    ? `${start}–${formatTime(endsAt, timeZone)} ${zone}`
    : `${start} ${zone} sampai selesai`;
}

/** Bagian tanggal terpisah: "Sabtu", "11", "September 2027" */
export function formatDateParts(iso: string, timeZone: TimeZone) {
  const date = new Date(iso);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("id-ID", { ...options, timeZone }).format(date);
  return {
    weekday: format({ weekday: "long" }),
    day: format({ day: "numeric" }),
    monthYear: format({ month: "long", year: "numeric" }),
  };
}

/** Tanggal berupa angka untuk hiasan, contoh "20.02.2027". */
export function formatNumericDate(iso: string, timeZone: TimeZone): string {
  return new Date(iso)
    .toLocaleDateString("id-ID", {
      timeZone,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    .replaceAll("/", ".");
}
