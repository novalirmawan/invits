"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  parseBasics,
  saveErrorMessage,
  slugReservedMessage,
  slugTakenMessage,
} from "@/lib/basics-input";
import { clearPendingDraft, savePendingDraft } from "@/lib/pending-draft";
import { reservedSlugs } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

/** Langsung disimpan kalau sudah masuk. Kalau belum, dilanjutkan ke daftar. */
export async function startInvitation(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const { values, error: invalid } = parseBasics((key) => formData.get(key));
  if (!values) return { error: invalid };

  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session?.claims) {
    if (reservedSlugs.has(values.slug)) return { error: slugReservedMessage };
    // Hanya undangan yang pernah terbit yang terlihat dari sini. Bentrok
    // dengan draf orang lain diselesaikan saat isian ini disimpan.
    const { data: used, error } = await supabase.rpc("get_invitation_route", {
      target_slug: values.slug,
    });
    if (error) return { error: saveErrorMessage(error) };
    if (used.length > 0) return { error: slugTakenMessage };

    await savePendingDraft(values);
    redirect("/register");
  }

  const { data, error } = await supabase
    .from("invitations")
    .insert({ ...values, user_id: session.claims.sub })
    .select("id")
    .single();
  if (error) return { error: saveErrorMessage(error) };

  await clearPendingDraft();
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/invitations/${data.id}?baru`);
}
