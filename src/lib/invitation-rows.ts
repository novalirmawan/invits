import type { Music, TimeZone } from "@/types/invitation";
import { customMusicUrl } from "./custom-music";
import { type EventInput, toLocal } from "./event-input";
import type { GiftInput } from "./gift-input";

// Bentuk baris dari database, dipakai dashboard dan halaman tamu.

export type EventRow = {
  id: string;
  name: string;
  starts_at: string;
  ends_at: string | null;
  time_zone: TimeZone;
  venue: string;
  address: string;
  maps_url: string | null;
  is_main: boolean;
};

export type GiftRow = {
  id: string;
  type: GiftInput["type"];
  holder: string;
  provider: string | null;
  number: string | null;
  address: string | null;
};

export type CustomMusicRow = {
  custom_music_path: string | null;
  custom_music_title: string | null;
};

export function toEventInput(row: EventRow): EventInput {
  const start = toLocal(row.starts_at, row.time_zone);
  return {
    id: row.id,
    name: row.name,
    date: start.date,
    startTime: start.time,
    endTime: row.ends_at ? toLocal(row.ends_at, row.time_zone).time : "",
    timeZone: row.time_zone,
    venue: row.venue,
    address: row.address,
    mapsUrl: row.maps_url ?? "",
    isMain: row.is_main,
  };
}

export function toGiftInput(row: GiftRow): GiftInput {
  return {
    ...row,
    provider: row.provider ?? "",
    number: row.number ?? "",
    address: row.address ?? "",
  };
}

export function toCustomMusic(row: CustomMusicRow): Music | undefined {
  if (!row.custom_music_path) return undefined;
  return {
    title: row.custom_music_title ?? "",
    url: customMusicUrl(row.custom_music_path),
  };
}
