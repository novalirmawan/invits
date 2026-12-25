import type { Invitation, InvitationEvent } from "@/types/invitation";

/** Lama acara di kalender bila jam selesainya tidak diisi. */
const DEFAULT_DURATION_MS = 3 * 60 * 60 * 1000;

/** Contoh: "20270911T020000Z" */
function toUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function calendarDetails(invitation: Invitation, event: InvitationEvent) {
  const start = new Date(event.startsAt);
  const end = event.endsAt
    ? new Date(event.endsAt)
    : new Date(start.getTime() + DEFAULT_DURATION_MS);
  const { bride, groom } = invitation;
  return {
    title: `${event.name} ${bride.nickname} & ${groom.nickname}`,
    location: [event.venue, event.address].filter(Boolean).join(", "),
    description: event.mapsUrl && `Peta: ${event.mapsUrl}`,
    start: toUtcStamp(start),
    end: toUtcStamp(end),
  };
}

export function googleCalendarUrl(
  invitation: Invitation,
  event: InvitationEvent,
): string {
  const details = calendarDetails(invitation, event);
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: details.title,
    dates: `${details.start}/${details.end}`,
    details: details.description,
    location: details.location,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

function escapeText(value: string): string {
  return value
    .replace(/[\\;,]/g, "\\$&")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** Format .ics membatasi panjang baris 75 byte. Sisanya pindah ke baris baru. */
function foldLine(line: string): string {
  let result = "";
  let size = 0;
  for (const character of line) {
    const bytes = new TextEncoder().encode(character).length;
    if (size + bytes > 75) {
      result += "\r\n ";
      size = 1;
    }
    result += character;
    size += bytes;
  }
  return result;
}

/** Isi file kalender .ics, dipakai iPhone dan aplikasi kalender lain. */
export function buildIcs(
  invitation: Invitation,
  event: InvitationEvent,
  uid: string,
): string {
  const details = calendarDetails(invitation, event);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invits//Undangan//ID",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${details.start}`,
    `DTSTART:${details.start}`,
    `DTEND:${details.end}`,
    `SUMMARY:${escapeText(details.title)}`,
    `LOCATION:${escapeText(details.location)}`,
    `DESCRIPTION:${escapeText(details.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(foldLine)
    .join("\r\n");
}

/** Jawaban berisi file .ics. 404 kalau undangan atau acaranya tidak ada. */
export function icsResponse(
  invitation: Invitation | null,
  eventId: string,
): Response {
  const event = invitation?.events.find(({ id }) => id === eventId);
  if (!invitation || !event) {
    return new Response("Acara tidak ditemukan", { status: 404 });
  }
  return new Response(buildIcs(invitation, event, `${event.id}@invits`), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${event.id}.ics"`,
    },
  });
}
