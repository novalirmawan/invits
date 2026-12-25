"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import {
  type AudioFormat,
  audioContentTypes,
  customMusicUrl,
  detectAudioFormat,
  MAX_MUSIC_TITLE_LENGTH,
} from "@/lib/custom-music";
import { getMyInvitation } from "@/lib/invitations";
import { createClient } from "@/lib/supabase/server";
import type { SaveState } from "./actions";

const notFound = { error: "Undangan tidak ditemukan." };
const failed = { error: "Lagu gagal disimpan. Silakan coba lagi." };

async function getCurrentPath(
  supabase: Awaited<ReturnType<typeof createClient>>,
  id: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("invitations")
    .select("custom_music_path")
    .eq("id", id)
    .single();
  if (error) throw new Error(`Musik gagal dibaca: ${error.message}`);
  return data.custom_music_path;
}

/**
 * Izin sekali pakai supaya browser mengirim lagu langsung ke Supabase. Lewat
 * server tidak bisa, karena Vercel membatasi kiriman sekitar 4,5 MB.
 */
export async function startMusicUpload(
  id: string,
  format: AudioFormat,
): Promise<{ path: string; url: string; error?: undefined } | { error: string }> {
  await getCurrentUser();
  if (!(await getMyInvitation(id))) return notFound;
  if (!Object.hasOwn(audioContentTypes, format)) return failed;

  const supabase = await createClient();
  const bucket = supabase.storage.from("music");

  // Bersihkan sisa unggahan yang dulu terputus di tengah jalan.
  const current = await getCurrentPath(supabase, id);
  const { data: files } = await bucket.list(id);
  const leftovers = (files ?? [])
    .map(({ name }) => `${id}/${name}`)
    .filter((path) => path !== current);
  if (leftovers.length > 0) await bucket.remove(leftovers);

  const path = `${id}/${crypto.randomUUID()}.${format}`;
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) {
    console.error("Izin unggah musik gagal:", error.message);
    return failed;
  }
  return { path, url: data.signedUrl };
}

/** Pasang lagu yang sudah terunggah, lalu hapus lagu sebelumnya. */
export async function finishMusicUpload(
  id: string,
  input: { path: string; title: string; hasConsent: boolean },
): Promise<SaveState> {
  await getCurrentUser();
  if (!(await getMyInvitation(id))) return notFound;
  if (input?.hasConsent !== true) {
    return { error: "Centang dulu pernyataan hak pakai lagu." };
  }
  const path = String(input.path);
  if (!path.startsWith(`${id}/`)) return failed;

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

  const previous = await getCurrentPath(supabase, id);
  const title =
    String(input.title)
      .trim()
      .slice(0, MAX_MUSIC_TITLE_LENGTH)
      // Emoji yang terpotong di batas panjang ditolak database.
      .replace(/[\ud800-\udbff]$/, "") || "Lagu saya";
  const { error } = await supabase
    .from("invitations")
    .update({
      music_id: null,
      custom_music_path: path,
      custom_music_title: title,
    })
    .eq("id", id);
  if (error) {
    console.error("Musik gagal dipasang:", error.code, error.message);
    await bucket.remove([path]);
    return failed;
  }
  if (previous && previous !== path) {
    const removal = await bucket.remove([previous]);
    // Sisa file ini dibersihkan lagi saat unggahan berikutnya.
    if (removal.error) console.error("Lagu lama:", removal.error.message);
  }

  revalidatePath("/dashboard", "layout");
  return { isSaved: true };
}
