"use server";

import { revalidatePath, updateTag } from "next/cache";
import { THEMES_TAG } from "@/lib/active-themes";
import { DEMO_MUSIC_TAG } from "@/lib/demo-music";
import { requireAdmin } from "@/lib/admin";
import {
  type AudioFormat,
  audioContentTypes,
  customMusicUrl,
  detectAudioFormat,
  getTrackPath,
  MAX_MUSIC_TITLE_LENGTH,
  toTrackUrl,
  TRACK_FOLDER,
} from "@/lib/custom-music";
import { createClient } from "@/lib/supabase/server";
import type { UploadPermit } from "@/lib/upload-audio";
import type { AdminState } from "../actions";

const failed = { error: "Gagal disimpan. Muat ulang, lalu coba lagi." };

function fail(error: { code?: string; message: string }): { error: string } {
  console.error("Katalog gagal disimpan:", error.code, error.message);
  return failed;
}

export async function setThemeActive(
  id: string,
  isActive: boolean,
): Promise<AdminState> {
  await requireAdmin();
  const supabase = await createClient();
  if (!isActive) {
    // Tanpa tema, pelanggan tidak bisa membuat undangan.
    const { data, error } = await supabase
      .from("themes")
      .select("id")
      .eq("is_active", true)
      .neq("id", id)
      .limit(1);
    if (error) return fail(error);
    if (data.length === 0) {
      return { error: "Harus ada minimal satu tema yang tampil." };
    }
  }
  const { error } = await supabase
    .from("themes")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) return fail(error);
  updateTag(THEMES_TAG);
  revalidatePath("/admin", "layout");
  return {};
}

export async function setTrackActive(
  id: string,
  isActive: boolean,
): Promise<AdminState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("music_tracks")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) return fail(error);
  updateTag(DEMO_MUSIC_TAG);
  revalidatePath("/admin", "layout");
  return {};
}

/** Musik ini diputar di semua demo tema, menggantikan yang sebelumnya. */
export async function setDemoTrack(id: string): Promise<AdminState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_demo_track", { target: id });
  if (error) return fail(error);
  updateTag(DEMO_MUSIC_TAG);
  revalidatePath("/admin", "layout");
  return {};
}

function readTitle(value: unknown): string {
  return (
    String(value ?? "")
      .trim()
      .slice(0, MAX_MUSIC_TITLE_LENGTH)
      // Emoji yang terpotong di batas panjang ditolak database.
      .replace(/[\ud800-\udbff]$/, "")
      .trim()
  );
}

export async function renameTrack(
  id: string,
  input: string,
): Promise<AdminState> {
  await requireAdmin();
  const title = readTitle(input);
  if (!title) return { error: "Isi judul musik." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("music_tracks")
    .update({ title })
    .eq("id", id);
  if (error) return fail(error);
  updateTag(DEMO_MUSIC_TAG);
  revalidatePath("/admin", "layout");
  return {};
}

/** Undangan yang memakainya menjadi tanpa musik. */
export async function deleteTrack(id: string): Promise<AdminState> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("music_tracks")
    .delete()
    .eq("id", id)
    .select("url")
    .maybeSingle();
  if (error) return fail(error);
  const path = data && getTrackPath(data.url);
  if (path) {
    const removal = await supabase.storage.from("music").remove([path]);
    // Sisa file ini dibersihkan saat unggahan berikutnya.
    if (removal.error) console.error("File musik:", removal.error.message);
  }
  updateTag(DEMO_MUSIC_TAG);
  revalidatePath("/admin", "layout");
  return {};
}

const LEFTOVER_AGE_MS = 60 * 60 * 1000;

/** Bersihkan file yang unggahannya terputus lebih dari satu jam lalu. */
async function removeLeftovers(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const [files, tracks] = await Promise.all([
    supabase.storage.from("music").list(TRACK_FOLDER, { limit: 1000 }),
    supabase.from("music_tracks").select("url"),
  ]);
  // Tanpa daftar yang lengkap, file yang masih dipakai bisa ikut terhapus.
  if (files.error || tracks.error || tracks.data.length >= 1000) return;
  const used = new Set(tracks.data.map(({ url }) => getTrackPath(url)));
  const leftovers = files.data
    .filter(
      ({ created_at }) =>
        created_at && Date.now() - Date.parse(created_at) > LEFTOVER_AGE_MS,
    )
    .map(({ name }) => `${TRACK_FOLDER}/${name}`)
    .filter((path) => !used.has(path));
  if (leftovers.length > 0) {
    await supabase.storage.from("music").remove(leftovers);
  }
}

export async function startTrackUpload(
  format: AudioFormat,
): Promise<UploadPermit> {
  await requireAdmin();
  if (!Object.hasOwn(audioContentTypes, format)) return failed;
  const supabase = await createClient();
  await removeLeftovers(supabase);
  const path = `${TRACK_FOLDER}/${crypto.randomUUID()}.${format}`;
  const { data, error } = await supabase.storage
    .from("music")
    .createSignedUploadUrl(path);
  if (error) return fail(error);
  return { path, url: data.signedUrl };
}

export async function finishTrackUpload(
  path: string,
  input: string,
): Promise<AdminState> {
  await requireAdmin();
  const title = readTitle(input);
  if (!title) return { error: "Isi judul musik." };
  if (!String(path).startsWith(`${TRACK_FOLDER}/`)) return failed;

  const supabase = await createClient();
  const bucket = supabase.storage.from("music");
  const response = await fetch(customMusicUrl(path), {
    headers: { Range: "bytes=0-11" },
    cache: "no-store",
  });
  const start = new Uint8Array(await response.arrayBuffer());
  if (!response.ok || !detectAudioFormat(start)) {
    await bucket.remove([path]);
    return { error: "File ini bukan lagu MP3 atau M4A." };
  }
  const { error } = await supabase
    .from("music_tracks")
    .insert({ title, url: toTrackUrl(path) });
  if (error) {
    await bucket.remove([path]);
    return fail(error);
  }
  revalidatePath("/admin", "layout");
  return {};
}
