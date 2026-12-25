import { supabaseUrl } from "./supabase/config";

export type PhotoSlot = "cover" | "bride" | "groom";

export type GalleryPhoto = { id: string; path: string; caption: string };

/** Alamat file di penyimpanan. `null` berarti belum ada foto. */
export type InvitationPhotos = Record<PhotoSlot, string | null> & {
  gallery: GalleryPhoto[];
};

// Keduanya juga dijaga di database (lihat migrasi foto).
export const MAX_GALLERY_PHOTOS = 10;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export const MAX_CAPTION_LENGTH = 150;

export function photoUrl(path: string | null): string | undefined {
  return path
    ? `${supabaseUrl}/storage/v1/object/public/photos/${path}`
    : undefined;
}
