import type { TimeZone } from "@/types/invitation";

/** Acara seperti yang diisi di formulir: tanggal dan jam setempat. */
export type EventInput = {
  id: string;
  name: string;
  /** "2027-09-11" */
  date: string;
  /** "09:00" */
  startTime: string;
  /** Kosong berarti "sampai selesai" */
  endTime: string;
  timeZone: TimeZone;
  venue: string;
  address: string;
  mapsUrl: string;
  /** Dipakai untuk hitung mundur dan tanggal di sampul */
  isMain: boolean;
};

export const eventLimits = {
  name: 100,
  venue: 150,
  address: 500,
  mapsUrl: 1000,
  count: 10,
};

// Indonesia tidak memakai waktu musim panas, jadi selisihnya selalu tetap.
const offsetHours: Record<TimeZone, number> = {
  "Asia/Jakarta": 7,
  "Asia/Makassar": 8,
  "Asia/Jayapura": 9,
};

export const timeZoneOptions: { value: TimeZone; label: string }[] = [
  { value: "Asia/Jakarta", label: "WIB (Indonesia Barat)" },
  { value: "Asia/Makassar", label: "WITA (Indonesia Tengah)" },
  { value: "Asia/Jayapura", label: "WIT (Indonesia Timur)" },
];

export function isTimeZone(value: unknown): value is TimeZone {
  return typeof value === "string" && Object.hasOwn(offsetHours, value);
}

/** Waktu setempat jadi ISO lengkap. `null` kalau tanggal atau jamnya salah. */
export function toIso(
  date: string,
  time: string,
  timeZone: TimeZone,
): string | null {
  if (!/^20\d\d-\d\d-\d\d$/.test(date) || !/^\d\d:\d\d$/.test(time)) {
    return null;
  }
  const iso = `${date}T${time}:00+0${offsetHours[timeZone]}:00`;
  const parsed = new Date(iso);
  // Tanggal seperti 31 Februari digeser diam-diam oleh Date, jadi dicek balik.
  if (Number.isNaN(parsed.getTime())) return null;
  return toLocal(iso, timeZone).date === date ? iso : null;
}

export function toLocal(iso: string, timeZone: TimeZone) {
  const shifted = new Date(
    new Date(iso).getTime() + offsetHours[timeZone] * 3_600_000,
  ).toISOString();
  return { date: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}

const mapsHost =
  /^((www|maps)\.)?google\.(com|co\.id)$|^(maps\.app\.)?goo\.gl$|^share\.google$/;

/**
 * Ambil link Google Maps dari teks yang ditempel. Tombol "Bagikan" di Maps
 * kadang menyertakan nama tempat di depan linknya. `null` kalau tidak ada.
 */
export function parseMapsUrl(input: string): string | null {
  const text = input.trim();
  const found = text.match(/https?:\/\/\S+/i)?.[0] ?? `https://${text}`;
  if (!URL.canParse(found)) return null;
  const url = new URL(found);
  url.protocol = "https:";
  const isMaps =
    mapsHost.test(url.hostname) && !url.port && !url.username && !url.password;
  return isMaps ? url.href : null;
}

export type MapPin = { lat: number; lng: number };

const pinUrlPrefix = "https://www.google.com/maps/search/?api=1&query=";

/** Titik dari peta disimpan sebagai link Google Maps berisi koordinat. */
export function toPinUrl({ lat, lng }: MapPin): string {
  return `${pinUrlPrefix}${lat.toFixed(6)},${lng.toFixed(6)}`;
}

/** `null` kalau linknya bukan buatan toPinUrl(). */
export function parsePinUrl(url: string): MapPin | null {
  if (!url.startsWith(pinUrlPrefix)) return null;
  const [, lat, lng] =
    url
      .slice(pinUrlPrefix.length)
      .match(/^(-?\d{1,2}\.\d+)(?:,|%2C)(-?\d{1,3}\.\d+)$/i) ?? [];
  return lat && lng ? { lat: Number(lat), lng: Number(lng) } : null;
}
