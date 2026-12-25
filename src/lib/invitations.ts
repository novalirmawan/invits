import "server-only";
import { cache } from "react";
import { getCurrentUser } from "./current-user";
import { type InvitationContent, readContent } from "./invitation-content";
import { createClient } from "./supabase/server";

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
