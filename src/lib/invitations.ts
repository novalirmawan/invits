import "server-only";
import { cache } from "react";
import { getCurrentUser } from "./current-user";
import type { EventInput } from "./event-input";
import type { GiftInput } from "./gift-input";
import type { Guest } from "./guest-input";
import { type InvitationContent, readContent } from "./invitation-content";
import {
  type EventRow,
  toCustomMusic,
  toEventInput,
  toGiftInput,
} from "./invitation-rows";
import type { InvitationPhotos } from "./photos";
import { createClient } from "./supabase/server";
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
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .select(`${summaryColumns}, cover_path, events(starts_at, time_zone)`)
    .eq("user_id", user.id)
    .eq("events.is_main", true)
    .order("created_at", { ascending: false })
    .overrideTypes<InvitationListRow[], { merge: false }>();
  if (error) throw new Error(`Undangan gagal dibaca: ${error.message}`);
  return data.map((row) => {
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

/** `null` kalau tidak ada atau milik akun lain. */
export const getMyInvitation = cache(
  async (id: string): Promise<InvitationSummary | null> => {
    const user = await getCurrentUser();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("invitations")
      .select(summaryColumns)
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle()
      .overrideTypes<InvitationRow, { merge: false }>();
    // 22P02: id di alamat bukan UUID.
    if (error && error.code !== "22P02") {
      throw new Error(`Undangan gagal dibaca: ${error.message}`);
    }
    return data ? toSummary(data) : null;
  },
);

/** `null` kalau tidak ada atau milik akun lain. */
export const getMyInvitationContent = cache(
  async (id: string): Promise<InvitationContent | null> => {
    const invitation = await getMyInvitation(id);
    if (!invitation) return null;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("invitations")
      .select("content")
      .eq("id", invitation.id)
      .single();
    if (error) throw new Error(`Isi undangan gagal dibaca: ${error.message}`);
    return readContent(data.content);
  },
);

/** Berurutan menurut waktu. `null` kalau undangannya bukan milik akun ini. */
export const getMyEvents = cache(
  async (id: string): Promise<EventInput[] | null> => {
    const invitation = await getMyInvitation(id);
    if (!invitation) return null;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select(
        "id, name, starts_at, ends_at, time_zone, venue, address, maps_url, is_main",
      )
      .eq("invitation_id", invitation.id)
      .order("starts_at")
      .order("sort_order")
      .overrideTypes<EventRow[], { merge: false }>();
    if (error) throw new Error(`Acara gagal dibaca: ${error.message}`);

    return data.map(toEventInput);
  },
);

/** `null` kalau undangannya bukan milik akun ini. */
export const getMyPhotos = cache(
  async (id: string): Promise<InvitationPhotos | null> => {
    const invitation = await getMyInvitation(id);
    if (!invitation) return null;

    const supabase = await createClient();
    const [paths, gallery] = await Promise.all([
      supabase
        .from("invitations")
        .select("cover:cover_path, bride:bride_photo_path, groom:groom_photo_path")
        .eq("id", invitation.id)
        .single(),
      supabase
        .from("gallery_items")
        .select("id, path:image_path, caption")
        .eq("invitation_id", invitation.id)
        .order("sort_order")
        .order("created_at"),
    ]);
    const error = paths.error ?? gallery.error;
    if (error) throw new Error(`Foto gagal dibaca: ${error.message}`);
    return { ...paths.data!, gallery: gallery.data ?? [] };
  },
);

/** `null` kalau undangannya bukan milik akun ini. */
export const getMyGifts = cache(
  async (id: string): Promise<GiftInput[] | null> => {
    const invitation = await getMyInvitation(id);
    if (!invitation) return null;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gift_accounts")
      .select("id, type, holder, provider, number:account_number, address")
      .eq("invitation_id", invitation.id)
      .order("sort_order")
      .order("created_at");
    if (error) throw new Error(`Amplop gagal dibaca: ${error.message}`);
    return data.map(toGiftInput);
  },
);

type GuestRow = {
  id: string;
  name: string;
  group_name: string | null;
  code: string;
  whatsapp_sent_at: string | null;
  rsvps: { attendance: Attendance; guest_count: number }[];
};

/** Urut menurut nama. `null` kalau undangannya bukan milik akun ini. */
export async function getMyGuests(id: string): Promise<Guest[] | null> {
  const invitation = await getMyInvitation(id);
  if (!invitation) return null;

  const supabase = await createClient();
  // Batasnya 1.000 tamu, sama dengan batas baris Supabase per permintaan.
  const { data, error } = await supabase
    .from("guests")
    .select(
      "id, name, group_name, code, whatsapp_sent_at, rsvps(attendance, guest_count)",
    )
    .eq("invitation_id", invitation.id)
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
        isSent: row.whatsapp_sent_at !== null,
        answer: answer
          ? { attendance: answer.attendance, guestCount: answer.guest_count }
          : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

/** Pesan buatan sendiri. `null` berarti memakai pesan bawaan. */
export async function getMyGuestMessage(id: string): Promise<string | null> {
  const invitation = await getMyInvitation(id);
  if (!invitation) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .select("guest_message")
    .eq("id", invitation.id)
    .single();
  if (error) throw new Error(`Pesan gagal dibaca: ${error.message}`);
  return data.guest_message || null;
}

/** Semua isian untuk ditampilkan. `null` kalau bukan milik akun ini. */
export async function getMyInvitationSource(id: string) {
  const [invitation, content, events, photos, gifts] = await Promise.all([
    getMyInvitation(id),
    getMyInvitationContent(id),
    getMyEvents(id),
    getMyPhotos(id),
    getMyGifts(id),
  ]);
  if (!invitation || !content || !events || !photos || !gifts) return null;
  const music =
    (await getMyCustomMusic(id)) ?? (await getMusic(invitation.musicId));
  return { content, events, photos, gifts, music };
}

/** Lagu unggahan sendiri, kalau undangannya memakai itu. */
export async function getMyCustomMusic(id: string): Promise<Music | undefined> {
  const invitation = await getMyInvitation(id);
  if (!invitation) return undefined;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .select("custom_music_path, custom_music_title")
    .eq("id", invitation.id)
    .single();
  if (error) throw new Error(`Musik gagal dibaca: ${error.message}`);
  return toCustomMusic(data);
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
  // Kosong kalau musiknya sudah dimatikan admin.
  return data ?? undefined;
}

/** Uji coba gratis hanya 1 kali per akun. */
export async function hasUsedTrial(): Promise<boolean> {
  const user = await getCurrentUser();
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
 * ada walau sudah dimatikan admin, selama masih boleh dibaca.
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
      .map(({ id, title, url }): MusicOption => ({ id, title, url })),
  };
}
