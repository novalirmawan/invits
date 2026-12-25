import "server-only";
import { cache } from "react";
import { getCurrentUser } from "./current-user";
import { customMusicUrl } from "./custom-music";
import { type EventInput, toLocal } from "./event-input";
import type { GiftInput } from "./gift-input";
import { type InvitationContent, readContent } from "./invitation-content";
import type { InvitationPhotos } from "./photos";
import { createClient } from "./supabase/server";
import type { Music, TimeZone } from "@/types/invitation";

export type InvitationStatus = "draft" | "published" | "suspended" | "expired";

export type InvitationSummary = {
  id: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  themeId: string;
  musicId: string | null;
};

type InvitationRow = {
  id: string;
  title: string | null;
  slug: string;
  status: InvitationStatus;
  theme_id: string;
  music_id: string | null;
};

const summaryColumns = "id, title, slug, status, theme_id, music_id";

function toSummary(row: InvitationRow): InvitationSummary {
  return {
    id: row.id,
    title: row.title || row.slug,
    slug: row.slug,
    status: row.status,
    themeId: row.theme_id,
    musicId: row.music_id,
  };
}

// Admin boleh membaca undangan semua orang, jadi RLS saja tidak cukup di sini:
// dashboard selalu menyaring milik akun yang sedang masuk.

export async function getMyInvitations(): Promise<InvitationSummary[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .select(summaryColumns)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .overrideTypes<InvitationRow[], { merge: false }>();
  if (error) throw new Error(`Undangan gagal dibaca: ${error.message}`);
  return data.map(toSummary);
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
export async function getMyInvitationContent(
  id: string,
): Promise<InvitationContent | null> {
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
}

type EventRow = {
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

/** Berurutan menurut waktu. `null` kalau undangannya bukan milik akun ini. */
export async function getMyEvents(id: string): Promise<EventInput[] | null> {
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

  return data.map((row) => {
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
  });
}

/** `null` kalau undangannya bukan milik akun ini. */
export async function getMyPhotos(
  id: string,
): Promise<InvitationPhotos | null> {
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
}

/** `null` kalau undangannya bukan milik akun ini. */
export async function getMyGifts(id: string): Promise<GiftInput[] | null> {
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
  return data.map((row) => ({
    ...row,
    provider: row.provider ?? "",
    number: row.number ?? "",
    address: row.address ?? "",
  }));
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
  if (!data.custom_music_path) return undefined;
  return {
    title: data.custom_music_title,
    url: customMusicUrl(data.custom_music_path),
  };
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
