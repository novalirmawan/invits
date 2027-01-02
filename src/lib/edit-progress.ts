import "server-only";
import { getMissingItems } from "./build-invitation";
import {
  contentSteps,
  type EditProgress,
  editorPath,
  getFinalSteps,
  type StepFlow,
} from "./edit-steps";
import {
  getMyEvents,
  getMyGifts,
  getMyInvitation,
  getMyInvitationContent,
  getMyPhotos,
} from "./invitations";
import { getDemoThemeId } from "./theme-demo";

/** `null` kalau undangannya bukan milik akun ini. */
export async function getEditProgress(
  id: string,
): Promise<EditProgress | null> {
  const [content, events, photos, gifts] = await Promise.all([
    getMyInvitationContent(id),
    getMyEvents(id),
    getMyPhotos(id),
    getMyGifts(id),
  ]);
  if (!content || !events || !photos || !gifts) return null;

  const progress: EditProgress = {
    // Nama, alamat, dan tema sudah wajib sejak undangan dibuat.
    "/info-dasar": "done",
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

/** Langkah sebelum dan sesudah halaman ini. */
export async function getStepFlow(id: string, path: string): Promise<StepFlow> {
  const [invitation, progress, photos, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    getEditProgress(id),
    getMyPhotos(id),
    getDemoThemeId(id),
  ]);
  const isDemo = demoThemeId !== null;
  const steps = [...contentSteps, ...getFinalSteps(isDemo)];
  const index = steps.findIndex((step) => step.path === path);
  const next = steps[index + 1];

  const state = progress?.[path];
  // Satu foto saja sudah terisi, jadi jangan ditulis "Lewati".
  const hasPhoto =
    path === "/foto" &&
    photos !== null &&
    Boolean(
      photos.cover || photos.bride || photos.groom || photos.gallery.length,
    );
  return {
    isGuided: invitation?.status === "draft" && !isDemo,
    previousHref: editorPath(id, steps[index - 1]?.path),
    next: { ...next, href: editorPath(id, next.path) },
    continueLabel:
      state === "todo"
        ? "Isi Nanti"
        : state === "optional" && !hasPhoto
          ? "Lewati"
          : "Lanjut",
    summaryHref: editorPath(id),
  };
}
