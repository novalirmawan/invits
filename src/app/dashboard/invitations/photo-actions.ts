"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/current-user";
import { getMyInvitation } from "@/lib/invitations";
import {
  type GalleryPhoto,
  MAX_CAPTION_LENGTH,
  MAX_GALLERY_PHOTOS,
  MAX_PHOTO_BYTES,
  type PhotoSlot,
} from "@/lib/photos";
import { removePhotoFiles } from "@/lib/photo-files";
import { refreshInvitation } from "@/lib/refresh-invitation";
import { createClient } from "@/lib/supabase/server";
import type { SaveState } from "./actions";

const slotColumns: Record<PhotoSlot, string> = {
  cover: "cover_path",
  bride: "bride_photo_path",
  groom: "groom_photo_path",
};

function getSlotColumn(slot: PhotoSlot) {
  return Object.hasOwn(slotColumns, slot) ? slotColumns[slot] : null;
}

const notFound = { error: "Undangan tidak ditemukan." };
const galleryFull = {
  error: `Galeri sudah berisi ${MAX_GALLERY_PHOTOS} foto.`,
};
const uploadFailed = { error: "Foto gagal disimpan. Silakan coba lagi." };

type Upload = { path: string; error?: undefined } | { error: string };

async function uploadFile(
  supabase: SupabaseClient,
  invitationId: string,
  formData: FormData,
): Promise<Upload> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih foto dulu." };
  }
  if (file.size > MAX_PHOTO_BYTES) return { error: "Foto paling besar 2 MB." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  // Semua file JPEG diawali tiga angka ini.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    return { error: "File ini bukan foto JPG." };
  }

  const path = `${invitationId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from("photos").upload(path, bytes, {
    contentType: "image/jpeg",
    // Isi file tidak pernah berubah, jadi boleh disimpan browser setahun.
    cacheControl: "31536000",
  });
  if (error) {
    console.error("Foto gagal diunggah:", error.message);
    return uploadFailed;
  }
  return { path };
}

type PhotoResult = { path: string; error?: undefined } | { error: string };

/** Pasang atau ganti foto sampul dan foto mempelai. */
export async function uploadPhoto(
  id: string,
  slot: PhotoSlot,
  formData: FormData,
): Promise<PhotoResult> {
  await requireUser();
  const column = getSlotColumn(slot);
  if (!column || !(await getMyInvitation(id))) return notFound;

  const supabase = await createClient();
  const upload = await uploadFile(supabase, id, formData);
  if (upload.error !== undefined) return upload;

  const { error } = await setSlot(supabase, id, column, upload.path);
  if (error) {
    await removePhotoFiles(supabase, [upload.path]);
    return uploadFailed;
  }
  refreshInvitation(id);
  return { path: upload.path };
}

/** Unggah foto cerita. Dipasang oleh updateContent() saat isian disimpan. */
export async function uploadStoryPhoto(
  id: string,
  formData: FormData,
): Promise<PhotoResult> {
  await requireUser();
  if (!(await getMyInvitation(id))) return notFound;
  return uploadFile(await createClient(), id, formData);
}

export async function removePhoto(
  id: string,
  slot: PhotoSlot,
): Promise<SaveState> {
  await requireUser();
  const column = getSlotColumn(slot);
  if (!column || !(await getMyInvitation(id))) return notFound;

  const { error } = await setSlot(await createClient(), id, column, null);
  if (error) return { error: "Foto gagal dihapus. Silakan coba lagi." };
  refreshInvitation(id);
  return {};
}

/** Tulis alamat foto baru, lalu hapus file lamanya. */
async function setSlot(
  supabase: SupabaseClient,
  id: string,
  column: string,
  path: string | null,
) {
  const previous = await supabase
    .from("invitations")
    .select(`path:${column}`)
    .eq("id", id)
    .single<{ path: string | null }>();
  if (previous.error) return previous;

  const result = await supabase
    .from("invitations")
    .update({ [column]: path })
    .eq("id", id);
  if (result.error) {
    console.error("Foto gagal dipasang:", result.error.message);
  } else if (previous.data.path) {
    await removePhotoFiles(supabase, [previous.data.path]);
  }
  return result;
}

type GalleryResult =
  { photo: GalleryPhoto; error?: undefined } | { error: string };

export async function addGalleryPhoto(
  id: string,
  formData: FormData,
): Promise<GalleryResult> {
  await requireUser();
  if (!(await getMyInvitation(id))) return notFound;

  const supabase = await createClient();
  const existing = await supabase
    .from("gallery_items")
    .select("sort_order")
    .eq("invitation_id", id)
    .order("sort_order", { ascending: false });
  if (existing.error) return uploadFailed;
  if (existing.data.length >= MAX_GALLERY_PHOTOS) return galleryFull;

  const upload = await uploadFile(supabase, id, formData);
  if (upload.error !== undefined) return upload;

  const { data, error } = await supabase
    .from("gallery_items")
    .insert({
      invitation_id: id,
      image_path: upload.path,
      sort_order: (existing.data[0]?.sort_order ?? -1) + 1,
    })
    .select("id, path:image_path, caption")
    .single();
  if (error) {
    await removePhotoFiles(supabase, [upload.path]);
    if (error.message.includes("Galeri sudah berisi")) return galleryFull;
    console.error("Foto galeri gagal disimpan:", error.code, error.message);
    return uploadFailed;
  }
  refreshInvitation(id);
  return { photo: data };
}

export async function removeGalleryPhoto(
  id: string,
  photoId: string,
): Promise<SaveState> {
  await requireUser();
  if (!(await getMyInvitation(id))) return notFound;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("invitation_id", id)
    .eq("id", photoId)
    .select("image_path");
  if (error) return { error: "Foto gagal dihapus. Silakan coba lagi." };
  await removePhotoFiles(
    supabase,
    data.map(({ image_path }) => image_path),
  );
  refreshInvitation(id);
  return {};
}

/** Simpan urutan dan keterangan foto yang sudah diunggah. */
export async function updateGallery(
  id: string,
  _previous: SaveState,
  input: { id: string; caption: string }[],
): Promise<SaveState> {
  await requireUser();
  if (!(await getMyInvitation(id))) return notFound;
  if (!Array.isArray(input) || input.length > MAX_GALLERY_PHOTOS) {
    return galleryFull;
  }

  const supabase = await createClient();
  const results = await Promise.all(
    input.map((photo, index) =>
      supabase
        .from("gallery_items")
        .update({
          caption: String(photo?.caption ?? "")
            .trim()
            .slice(0, MAX_CAPTION_LENGTH)
            // Emoji yang terpotong di batas panjang ditolak database.
            .replace(/[\ud800-\udbff]$/, ""),
          sort_order: index,
        })
        .eq("invitation_id", id)
        .eq("id", String(photo?.id)),
    ),
  );
  const failed = results.find(({ error }) => error);
  if (failed?.error) {
    console.error("Galeri gagal disimpan:", failed.error.message);
    return { error: "Galeri gagal disimpan. Silakan coba lagi." };
  }
  refreshInvitation(id);
  return { isSaved: true };
}
