"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMissingItems } from "@/lib/build-invitation";
import { getCurrentUser } from "@/lib/current-user";
import { CUSTOM_MUSIC_ID } from "@/lib/custom-music";
import {
  type EventInput,
  eventLimits,
  isTimeZone,
  parseMapsUrl,
  toIso,
} from "@/lib/event-input";
import {
  type GiftInput,
  giftLimits,
  isGiftType,
  parseAccountNumber,
} from "@/lib/gift-input";
import { parseInstagram, readContent } from "@/lib/invitation-content";
import { getMyInvitationSource } from "@/lib/invitations";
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
  if (error.message.includes("sudah punya 10 undangan")) {
    return "Satu akun maksimal 10 undangan. Hubungi admin kalau perlu lebih.";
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
  const previous = await supabase
    .from("invitations")
    .select("path:custom_music_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (previous.error) return { error: saveErrorMessage(previous.error) };
  if (!previous.data) return { error: "Undangan tidak ditemukan." };

  // Lagu sendiri dipasang lewat music-actions.ts, jadi di sini dibiarkan.
  const { music_id, ...others } = values;
  const keepsCustomMusic = music_id === CUSTOM_MUSIC_ID;
  const { error } = await supabase
    .from("invitations")
    .update(
      keepsCustomMusic
        ? others
        : { ...values, custom_music_path: null, custom_music_title: null },
    )
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: saveErrorMessage(error) };

  if (!keepsCustomMusic && previous.data.path) {
    const removal = await supabase.storage
      .from("music")
      .remove([previous.data.path]);
    if (removal.error) console.error("Lagu lama:", removal.error.message);
  }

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

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Ubah satu isian acara jadi baris tabel, atau pesan kesalahannya. */
function parseEvent(input: Partial<Record<keyof EventInput, unknown>> | null) {
  const text = (key: keyof EventInput) => {
    const value = input?.[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const id = text("id");
  const name = text("name");
  const venue = text("venue");
  const address = text("address");
  const timeZone = input?.timeZone;

  if (!uuidPattern.test(id) || !isTimeZone(timeZone)) {
    return { error: "data tidak lengkap. Muat ulang halaman, lalu coba lagi" };
  }
  if (!name) return { error: "isi nama acara" };
  if (
    name.length > eventLimits.name ||
    venue.length > eventLimits.venue ||
    address.length > eventLimits.address
  ) {
    return { error: "isian terlalu panjang" };
  }

  const startsAt = toIso(text("date"), text("startTime"), timeZone);
  if (!startsAt) return { error: "isi tanggal dan jam mulai yang benar" };
  const endsAt = text("endTime")
    ? toIso(text("date"), text("endTime"), timeZone)
    : null;
  if (text("endTime") && (!endsAt || endsAt <= startsAt)) {
    return {
      error:
        "jam selesai harus setelah jam mulai. Kalau lewat tengah malam, kosongkan saja",
    };
  }

  const mapsUrl = text("mapsUrl") ? parseMapsUrl(text("mapsUrl")) : null;
  if (text("mapsUrl") && !mapsUrl) {
    return { error: "link peta harus berasal dari Google Maps" };
  }
  if (mapsUrl && mapsUrl.length > eventLimits.mapsUrl) {
    return { error: "link peta terlalu panjang. Pakai link dari tombol Bagikan" };
  }

  return {
    values: {
      id,
      name,
      starts_at: startsAt,
      ends_at: endsAt,
      time_zone: timeZone,
      venue,
      address,
      maps_url: mapsUrl,
      is_main: input?.isMain === true,
    },
  };
}

/** Simpan seluruh daftar acara. Acara yang tidak ada di daftar dihapus. */
export async function updateEvents(
  id: string,
  _previous: SaveState,
  input: EventInput[],
): Promise<SaveState> {
  const user = await getCurrentUser();
  if (!Array.isArray(input) || input.length > eventLimits.count) {
    return { error: `Paling banyak ${eventLimits.count} acara.` };
  }

  const rows = [];
  for (const [index, event] of input.entries()) {
    const { values, error } = parseEvent(event);
    if (!values) return { error: `Acara ${index + 1}: ${error}.` };
    rows.push({ ...values, invitation_id: id });
  }
  rows.sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));

  // Selalu tepat satu acara utama.
  const mainId = (rows.find((row) => row.is_main) ?? rows[0])?.id;
  const values = rows
    .map((row, index) => ({
      ...row,
      is_main: row.id === mainId,
      sort_order: index,
    }))
    // Acara utama ditulis terakhir. Database hanya mengizinkan satu acara
    // utama, jadi yang lama harus dilepas lebih dulu.
    .sort((a, b) => Number(a.is_main) - Number(b.is_main));

  return replaceRows(id, user.id, "events", values);
}

/** Ubah satu isian amplop jadi baris tabel, atau pesan kesalahannya. */
function parseGift(input: Partial<Record<keyof GiftInput, unknown>> | null) {
  const text = (key: keyof GiftInput) => {
    const value = input?.[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const id = text("id");
  const type = input?.type;
  const holder = text("holder");
  const provider = text("provider");
  const address = text("address");

  if (!uuidPattern.test(id) || !isGiftType(type)) {
    return { error: "data tidak lengkap. Muat ulang halaman, lalu coba lagi" };
  }
  if (
    holder.length > giftLimits.holder ||
    provider.length > giftLimits.provider ||
    address.length > giftLimits.address
  ) {
    return { error: "isian terlalu panjang" };
  }

  // Kolom milik jenis lain dikosongkan, karena database menolaknya.
  const values = {
    id,
    type,
    holder,
    provider: null as string | null,
    account_number: null as string | null,
    address: null as string | null,
  };
  if (type === "address") {
    if (!holder) return { error: "isi nama penerima" };
    if (!address) return { error: "isi alamat lengkap" };
    return { values: { ...values, address } };
  }

  if (!provider) {
    return { error: `isi nama ${type === "bank" ? "bank" : "e-wallet"}` };
  }
  const number = parseAccountNumber(text("number"));
  if (!number) {
    return { error: "nomor hanya boleh berisi angka, minimal 5 angka" };
  }
  if (!holder) return { error: "isi nama pemilik" };
  return { values: { ...values, provider, account_number: number } };
}

/** Simpan seluruh daftar amplop. Amplop yang tidak ada di daftar dihapus. */
export async function updateGifts(
  id: string,
  _previous: SaveState,
  input: GiftInput[],
): Promise<SaveState> {
  const user = await getCurrentUser();
  if (!Array.isArray(input) || input.length > giftLimits.count) {
    return { error: `Paling banyak ${giftLimits.count} amplop.` };
  }

  const rows = [];
  for (const [index, gift] of input.entries()) {
    const { values, error } = parseGift(gift);
    if (!values) return { error: `Amplop ${index + 1}: ${error}.` };
    rows.push({ ...values, invitation_id: id, sort_order: index });
  }
  return replaceRows(id, user.id, "gift_accounts", rows);
}

/** Ganti semua baris milik satu undangan dengan daftar yang baru. */
async function replaceRows(
  id: string,
  userId: string,
  table: "events" | "gift_accounts",
  values: ({ id: string } & Record<string, unknown>)[],
): Promise<SaveState> {
  const supabase = await createClient();
  const owned = await supabase
    .from("invitations")
    .select("id")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (owned.error) return { error: saveErrorMessage(owned.error) };
  if (!owned.data) return { error: "Undangan tidak ditemukan." };

  let removal = supabase.from(table).delete().eq("invitation_id", id);
  if (values.length > 0) {
    removal = removal.not("id", "in", `(${values.map((row) => row.id)})`);
  }
  const { error: removalError } = await removal;
  if (removalError) return { error: saveErrorMessage(removalError) };

  if (values.length > 0) {
    const { error } = await supabase.from(table).upsert(values);
    if (error) return { error: saveErrorMessage(error) };
  }

  revalidatePath("/dashboard", "layout");
  return { isSaved: true };
}

/** Terbitkan dengan uji coba 3 hari. Batasnya dijaga fungsi di database. */
export async function startTrial(id: string): Promise<SaveState> {
  await getCurrentUser();
  const source = await getMyInvitationSource(id);
  if (!source) return { error: "Undangan tidak ditemukan." };
  if (getMissingItems(source).some(({ isRequired }) => isRequired)) {
    return { error: "Lengkapi dulu nama mempelai dan acaranya." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("start_trial", { target: id });
  if (error?.hint === "trial_used") {
    return { error: "Uji coba gratis sudah pernah dipakai di akun ini." };
  }
  if (error) {
    console.error("Uji coba gagal dimulai:", error.code, error.message);
    return { error: "Undangan gagal diterbitkan. Muat ulang, lalu coba lagi." };
  }

  revalidatePath("/dashboard", "layout");
  return { isSaved: true };
}
