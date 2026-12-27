import "server-only";
import { getMissingItems } from "./build-invitation";
import {
  getMyEvents,
  getMyGifts,
  getMyInvitationContent,
  getMyPhotos,
} from "./invitations";

export type StepState = "done" | "todo" | "optional";

/** Kelengkapan setiap bagian isian, menurut alamat halamannya. */
export type EditProgress = Record<string, StepState>;

/** `null` kalau undangannya bukan milik akun ini. */
export async function getEditProgress(id: string): Promise<EditProgress | null> {
  const [content, events, photos, gifts] = await Promise.all([
    getMyInvitationContent(id),
    getMyEvents(id),
    getMyPhotos(id),
    getMyGifts(id),
  ]);
  if (!content || !events || !photos || !gifts) return null;

  const progress: EditProgress = {
    // Nama, alamat, dan tema sudah wajib sejak undangan dibuat.
    "": "done",
    "/mempelai": "done",
    "/acara": "done",
    "/foto": "done",
    "/amplop": gifts.length > 0 ? "done" : "optional",
  };
  for (const { path, isRequired } of getMissingItems({
    content,
    events,
    photos,
  })) {
    progress[path] = isRequired ? "todo" : "optional";
  }
  return progress;
}
