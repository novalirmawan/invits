"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { parseInstagram, readContent } from "@/lib/invitation-content";
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type SaveState = { error?: string; isSaved?: boolean };

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function parseBasics(formData: FormData) {
  const title = readText(formData, "title");
  const slug = readText(formData, "slug");
  const themeId = readText(formData, "themeId");
  const musicId = readText(formData, "musicId");

  if (!title) return { error: "Isi nama undangan." };
  if (title.length > 150) {
    return { error: "Nama undangan paling panjang 150 huruf." };
  }
  if (slug.length < SLUG_MIN_LENGTH || slug.length > SLUG_MAX_LENGTH) {
    return {
      error: `Alamat link harus ${SLUG_MIN_LENGTH}–${SLUG_MAX_LENGTH} karakter.`,
    };
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return {
      error: "Alamat link hanya boleh berisi huruf kecil, angka, dan tanda -.",
    };
  }
  if (!themeId) return { error: "Pilih tema." };

  return {
    values: { title, slug, theme_id: themeId, music_id: musicId || null },
  };
}

function saveErrorMessage(error: PostgrestError): string {
  // Batas ini dijaga database, jadi tetap benar walau dua orang
  // menyimpan alamat yang sama pada saat bersamaan.
  if (error.code === "23505") {
    return "Alamat link ini sudah dipakai. Coba tambahkan tanggal atau nama lain.";
  }
  if (error.message.includes("invitations_slug_reserved")) {
    return "Alamat link ini dipakai oleh sistem. Pilih yang lain.";
  }
  if (error.message.includes("invitations_content_check")) {
    return "Isian terlalu panjang. Ringkas kisah cinta, lalu simpan lagi.";
  }
  console.error("Undangan gagal disimpan:", error.code, error.message);
  return "Undangan gagal disimpan. Silakan coba lagi.";
}

export async function createInvitation(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const user = await getCurrentUser();
  const { values, error: invalid } = parseBasics(formData);
  if (!values) return { error: invalid };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .insert({ ...values, user_id: user.id })
    .select("id")
    .single();
  if (error) return { error: saveErrorMessage(error) };

  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/invitations/${data.id}?baru`);
}

export async function updateBasics(
  id: string,
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const user = await getCurrentUser();
  const { values, error: invalid } = parseBasics(formData);
  if (!values) return { error: invalid };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .update(values)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");
  if (error) return { error: saveErrorMessage(error) };
  if (data.length === 0) return { error: "Undangan tidak ditemukan." };

  revalidatePath("/dashboard", "layout");
  return { isSaved: true };
}

/** Isian mentah dari formulir. Tidak dipercaya, jadi dibaca ulang di sini. */
export async function updateContent(
  id: string,
  _previous: SaveState,
  input: unknown,
): Promise<SaveState> {
  const user = await getCurrentUser();
  const values = readContent(input);

  const people = [
    ["wanita", "bride"],
    ["pria", "groom"],
  ] as const;
  for (const [label, key] of people) {
    const typed = (input as Record<string, { instagram?: unknown } | undefined>)?.[
      key
    ]?.instagram;
    if (typeof typed === "string" && typed.trim() && !parseInstagram(typed)) {
      return {
        error: `Instagram mempelai ${label} belum benar. Contoh: nama.akun`,
      };
    }
  }
  const untitled = values.loveStory.findIndex(({ title }) => !title);
  if (untitled !== -1) {
    return { error: `Isi judul untuk cerita ke-${untitled + 1}.` };
  }

  const supabase = await createClient();
  const current = await supabase
    .from("invitations")
    .select("content")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (current.error) return { error: saveErrorMessage(current.error) };
  if (!current.data) return { error: "Undangan tidak ditemukan." };

  const { error } = await supabase
    .from("invitations")
    // Isi lain di "content" tidak ikut terhapus.
    .update({ content: { ...current.data.content, ...values } })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: saveErrorMessage(error) };

  revalidatePath("/dashboard", "layout");
  return { isSaved: true };
}
