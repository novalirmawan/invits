import "server-only";
import { cache } from "react";
import { requireUser } from "./current-user";
import { resolveTrackUrl } from "./custom-music";
import type { EventInput } from "./event-input";
import type { GiftInput } from "./gift-input";
import type { Guest } from "./guest-input";
import {
  type InvitationContent,
  readContent,
  readMusicStart,
} from "./invitation-content";
import {
  type CustomMusicRow,
  type EventRow,
  toCustomMusic,
  toEventInput,
  toGiftInput,
} from "./invitation-rows";
import type { InvitationPhotos } from "./photos";
import { createClient } from "./supabase/server";
import { getDemoThemes } from "./theme-demo";
import type { Attendance, Music, TimeZone } from "@/types/invitation";

export type InvitationStatus = "draft" | "published" | "suspended" | "expired";

export type InvitationSummary = {
  id: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  themeId: string;
  musicId: string | null;
  trialStartedAt: string | null;
  expiresAt: string | null;
};

type InvitationRow = {
  id: string;
  title: string | null;
  slug: string;
  status: InvitationStatus;
  theme_id: string;
  music_id: string | null;
  trial_started_at: string | null;
  expires_at: string | null;
};

const summaryColumns =
  "id, title, slug, status, theme_id, music_id, trial_started_at, expires_at";

function toSummary(row: InvitationRow): InvitationSummary {
  return {
    id: row.id,
    title: row.title || row.slug,
    slug: row.slug,
    status: row.status,
    themeId: row.theme_id,
    musicId: row.music_id,
    trialStartedAt: row.trial_started_at,
    expiresAt: row.expires_at,
  };
}

// Fungsi yang memakai cache() dibaca oleh menu edit dan halamannya sekaligus,
// jadi database cukup ditanya sekali per permintaan.
//
// Admin boleh membaca undangan semua orang, jadi RLS saja tidak cukup di sini:
// dashboard selalu menyaring milik akun yang sedang masuk.

export type InvitationListItem = InvitationSummary & {
  coverPath: string | null;
  mainEvent?: { startsAt: string; timeZone: TimeZone };
};

type InvitationListRow = InvitationRow & {
  cover_path: string | null;
  events: { starts_at: string; time_zone: TimeZone }[];
};

export async function getMyInvitations(): Promise<InvitationListItem[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data, error }, demos] = await Promise.all([
    supabase
      .from("invitations")
      .select(`${summaryColumns}, cover_path, events(starts_at, time_zone)`)
      .eq("user_id", user.id)
      .eq("events.is_main", true)
      .order("created_at", { ascending: false })
      .overrideTypes<InvitationListRow[], { merge: false }>(),
    getDemoThemes(),
  ]);
  if (error) throw new Error(`Undangan gagal dibaca: ${error.message}`);
  // Isi demo tema milik admin diedit lewat halaman admin, bukan di sini.
  const own = data.filter(({ id }) => !demos.has(id));
  return own.map((row) => {
    const event = row.events[0];
    return {
      ...toSummary(row),
      coverPath: row.cover_path,
      mainEvent: event && {
        startsAt: event.starts_at,
        timeZone: event.time_zone,
      },
    };
  });
}

type InvitationDetailRow = InvitationRow &
  Omit<InvitationPhotos, "gallery"> &
  CustomMusicRow & { content: unknown; guest_message: string | null };

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Satu baris berisi semua isian, supaya halaman edit tidak bertanya berkali-kali.
const getMyRow = cache(
  async (id: string): Promise<InvitationDetailRow | null> => {
    const user = await requireUser();
    if (!uuidPattern.test(id)) return null;
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("invitations")
      .select(
        `${summaryColumns}, content, guest_message, custom_music_path, custom_music_title, cover:cover_path, bride:bride_photo_path, groom:groom_photo_path`,
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle()
      .overrideTypes<InvitationDetailRow, { merge: false }>();
    if (error) throw new Error(`Undangan gagal dibaca: ${error.message}`);
    return data;
  },
);

/**
 * Data di tabel lain dibaca bersamaan dengan undangannya, bukan bergantian.
 * RLS menjaga isinya, dan hasilnya `null` kalau bukan milik akun ini.
 */
export async function withMyInvitation<T>(
  id: string,
  load: (supabase: Awaited<ReturnType<typeof createClient>>) => Promise<T>,
): Promise<T | null> {
  await requireUser();
  if (!uuidPattern.test(id)) return null;
  const supabase = await createClient();
  const [invitation, result] = await Promise.all([
    getMyRow(id),
    load(supabase),
  ]);
  return invitation && result;
}

/** `null` kalau tidak ada atau milik akun lain. */
export async function getMyInvitation(
  id: string,
): Promise<InvitationSummary | null> {
  const row = await getMyRow(id);
  return row && toSummary(row);
}

/** `null` kalau tidak ada atau milik akun lain. */
export async function getMyInvitationContent(
  id: string,
): Promise<InvitationContent | null> {
  const row = await getMyRow(id);
  return row && readContent(row.content);
}

/** Berurutan menurut waktu. `null` kalau undangannya bukan milik akun ini. */
export const getMyEvents = cache((id: string): Promise<EventInput[] | null> =>
  withMyInvitation(id, async (supabase) => {
    const { data, error } = await supabase
      .from("events")
      .select(
        "id, name, starts_at, ends_at, time_zone, venue, address, maps_url, is_main",
      )
      .eq("invitation_id", id)
      .order("starts_at")
      .order("sort_order")
      .overrideTypes<EventRow[], { merge: false }>();
    if (error) throw new Error(`Acara gagal dibaca: ${error.message}`);
    return data.map(toEventInput);
  }),
);

/** `null` kalau undangannya bukan milik akun ini. */
export const getMyPhotos = cache(
  async (id: string): Promise<InvitationPhotos | null> => {
    const [row, gallery] = await Promise.all([
      getMyRow(id),
      withMyInvitation(id, async (supabase) => {
        const { data, error } = await supabase
          .from("gallery_items")
          .select("id, path:image_path, caption")
          .eq("invitation_id", id)
          .order("sort_order")
          .order("created_at");
        if (error) throw new Error(`Foto gagal dibaca: ${error.message}`);
        return data;
      }),
    ]);
    if (!row || !gallery) return null;
    return { cover: row.cover, bride: row.bride, groom: row.groom, gallery };
  },
);

/** `null` kalau undangannya bukan milik akun ini. */
export const getMyGifts = cache((id: string): Promise<GiftInput[] | null> =>
  withMyInvitation(id, async (supabase) => {
    const { data, error } = await supabase
      .from("gift_accounts")
      .select("id, type, holder, provider, number:account_number, address")
      .eq("invitation_id", id)
      .order("sort_order")
      .order("created_at");
    if (error) throw new Error(`Amplop gagal dibaca: ${error.message}`);
    return data.map(toGiftInput);
  }),
);

type GuestRow = {
  id: string;
  name: string;
  group_name: string | null;
  code: string;
  whatsapp_sent_at: string | null;
  /** Tidak ada sebelum SQL nomor WhatsApp dijalankan. */
  whatsapp_number?: string | null;
  rsvps: { attendance: Attendance; guest_count: number }[];
};

/** Urut menurut nama. `null` kalau undangannya bukan milik akun ini. */
export function getMyGuests(id: string): Promise<Guest[] | null> {
  return withMyInvitation(id, async (supabase) => {
    // Batasnya 1.000 tamu, sama dengan batas baris Supabase per permintaan.
    const { data, error } = await supabase
      .from("guests")
      .select("*, rsvps(attendance, guest_count)")
      .eq("invitation_id", id)
      .overrideTypes<GuestRow[], { merge: false }>();
    if (error) throw new Error(`Daftar tamu gagal dibaca: ${error.message}`);
    return data
      .map((row): Guest => {
        const answer = row.rsvps[0];
        return {
          id: row.id,
          name: row.name,
          group: row.group_name ?? "",
          code: row.code,
          phone: row.whatsapp_number ?? "",
          isSent: row.whatsapp_sent_at !== null,
          answer: answer
            ? { attendance: answer.attendance, guestCount: answer.guest_count }
            : null,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "id"));
  });
}

/** Pesan buatan sendiri. `null` berarti memakai pesan bawaan. */
export async function getMyGuestMessage(id: string): Promise<string | null> {
  return (await getMyRow(id))?.guest_message || null;
}

/** Semua isian untuk ditampilkan. `null` kalau bukan milik akun ini. */
export async function getMyInvitationSource(id: string) {
  const [row, events, photos, gifts] = await Promise.all([
    getMyRow(id),
    getMyEvents(id),
    getMyPhotos(id),
    getMyGifts(id),
  ]);
  if (!row || !events || !photos || !gifts) return null;
  const music = toCustomMusic(row) ?? (await getMusic(row.music_id));
  return {
    content: readContent(row.content),
    events,
    photos,
    gifts,
    music: music && { ...music, startAt: readMusicStart(row.content) },
  };
}

/** Lagu unggahan sendiri, kalau undangannya memakai itu. */
export async function getMyCustomMusic(id: string): Promise<Music | undefined> {
  const row = await getMyRow(id);
  return row ? toCustomMusic(row) : undefined;
}

/** Detik mulai lagu yang sedang dipakai */
export async function getMyMusicStart(id: string): Promise<number> {
  return readMusicStart((await getMyRow(id))?.content);
}

async function getMusic(id: string | null): Promise<Music | undefined> {
  if (!id) return undefined;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("music_tracks")
    .select("title, url")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Musik gagal dibaca: ${error.message}`);
  // Kosong kalau musiknya sudah dihapus admin.
  return data
    ? { title: data.title, url: resolveTrackUrl(data.url) }
    : undefined;
}

/** Uji coba gratis hanya 1 kali per akun. */
export async function hasUsedTrial(): Promise<boolean> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("trial_used_at")
    .eq("id", user.id)
    .single();
  if (error) throw new Error(`Profil gagal dibaca: ${error.message}`);
  return data.trial_used_at !== null;
}

export type ThemeOption = { id: string; name: string };
export type MusicOption = { id: string; title: string; url: string };

/**
 * Pilihan tema dan musik yang aktif. Pilihan yang sedang dipakai undangan tetap
 * ada walau sudah disembunyikan admin.
 */
export async function getCatalog(current?: InvitationSummary) {
  const supabase = await createClient();
  const [themes, music] = await Promise.all([
    supabase.from("themes").select("id, name, is_active").order("name"),
    supabase
      .from("music_tracks")
      .select("id, title, url, is_active")
      .order("title"),
  ]);
  const error = themes.error ?? music.error;
  if (error) throw new Error(`Katalog gagal dibaca: ${error.message}`);

  return {
    themes: (themes.data ?? [])
      .filter((theme) => theme.is_active || theme.id === current?.themeId)
      .map(({ id, name }): ThemeOption => ({ id, name })),
    music: (music.data ?? [])
      .filter((track) => track.is_active || track.id === current?.musicId)
      .map(({ id, title, url }): MusicOption => ({
        id,
        title,
        url: resolveTrackUrl(url),
      })),
  };
}
