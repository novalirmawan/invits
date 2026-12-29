import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import {
  type BasicsValues,
  isLimitReached,
  isSlugTaken,
  parseBasics,
} from "./basics-input";
import { SLUG_MAX_LENGTH } from "./slug";
import { cookieOptions } from "./supabase/config";

// Isian "Undangan baru" dari pengunjung yang belum masuk. Disimpan di cookie,
// dan saat mendaftar dengan email juga dititipkan ke data akunnya, karena link
// konfirmasi bisa dibuka di browser lain.

const COOKIE = "undangan-baru";
const ONE_DAY = 60 * 60 * 24;

/** `id` menandai satu isian, supaya tidak dibuat dua kali. */
export type PendingDraft = { id: string; values: BasicsValues };

/** Isi cookie dan data akun bisa diubah pemiliknya, jadi selalu diperiksa. */
function readDraft(source: unknown): PendingDraft | null {
  if (typeof source !== "object" || source === null) return null;
  const draft = source as Record<string, unknown>;
  const { values } = parseBasics((key) => draft[key]);
  if (!values || typeof draft.id !== "string") return null;
  return { id: draft.id, values };
}

export function toStoredDraft({ id, values }: PendingDraft) {
  return {
    id,
    title: values.title,
    slug: values.slug,
    themeId: values.theme_id,
    musicId: values.music_id ?? "",
  };
}

export async function getPendingDraft(): Promise<PendingDraft | null> {
  try {
    return readDraft(JSON.parse((await cookies()).get(COOKIE)?.value ?? ""));
  } catch {
    return null;
  }
}

/** Browser menyimpan halaman yang pernah dibuka, termasuk isian lamanya. */
const refreshForm = () => revalidatePath("/undangan/baru");

async function keepDraft(draft: PendingDraft) {
  (await cookies()).set(COOKIE, JSON.stringify(toStoredDraft(draft)), {
    ...cookieOptions,
    maxAge: ONE_DAY,
  });
  refreshForm();
}

export const savePendingDraft = (values: BasicsValues) =>
  keepDraft({ id: randomUUID(), values });

export async function clearPendingDraft() {
  (await cookies()).delete(COOKIE);
  refreshForm();
}

/**
 * Dipanggil tepat setelah berhasil masuk. Isian yang tertunda dibuat menjadi
 * draf, lalu alamat halaman tujuan dikembalikan.
 */
export async function openAfterSignIn(
  supabase: SupabaseClient,
  user: User,
): Promise<string> {
  const { new_draft: stored, last_draft_id: usedId } = user.user_metadata;
  const draft = (await getPendingDraft()) ?? readDraft(stored);
  if (!draft) return "/dashboard";
  if (draft.id === usedId) {
    // Sudah dibuat dari browser lain.
    await clearPendingDraft();
    return "/dashboard";
  }

  const result = await createDraft(supabase, user.id, draft.values);
  if ("reason" in result) {
    // Isiannya dikembalikan ke formulir, jadi tidak ada yang hilang.
    await keepDraft(draft);
    return `/undangan/baru?pesan=${result.reason}`;
  }

  await clearPendingDraft();
  const { error } = await supabase.auth.updateUser({
    data: { new_draft: null, last_draft_id: draft.id },
  });
  if (error) console.error("Isian gagal ditandai selesai:", error.message);
  return `/dashboard/invitations/${result.id}?baru${result.isSlugChanged ? "&alamat=diganti" : ""}`;
}

type CreateResult =
  { id: string; isSlugChanged: boolean } | { reason: "batas" | "gagal" };

async function createDraft(
  supabase: SupabaseClient,
  userId: string,
  values: BasicsValues,
): Promise<CreateResult> {
  // "rina-dan-budi", lalu "-2" sampai "-5", dan terakhir akhiran acak.
  const suffixes = [
    "",
    "-2",
    "-3",
    "-4",
    "-5",
    `-${randomBytes(3).toString("hex")}`,
  ];
  for (const suffix of suffixes) {
    const base = values.slug.slice(0, SLUG_MAX_LENGTH - suffix.length);
    const { data, error } = await supabase
      .from("invitations")
      .insert({
        ...values,
        slug: base.replace(/-+$/, "") + suffix,
        user_id: userId,
      })
      .select("id")
      .single();
    if (data) return { id: data.id, isSlugChanged: suffix !== "" };
    if (isLimitReached(error)) return { reason: "batas" };
    if (!isSlugTaken(error)) {
      console.error("Isian gagal menjadi draf:", error.code, error.message);
      break;
    }
  }
  return { reason: "gagal" };
}
