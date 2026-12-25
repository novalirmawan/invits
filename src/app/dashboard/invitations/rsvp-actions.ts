"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string };

const GONE = "Jawaban ini sudah tidak ada. Muat ulang halaman.";

// RLS memastikan hanya jawaban di undangan milik sendiri yang bisa berubah.

export async function setWishVisibility(
  id: string,
  isVisible: boolean,
): Promise<Result> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rsvps")
    .update({ is_visible: isVisible === true })
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("Ucapan gagal diubah:", error.code, error.message);
    return { error: "Ucapan gagal diubah. Silakan coba lagi." };
  }
  if (data.length === 0) return { error: GONE };
  revalidatePath("/dashboard", "layout");
  return {};
}

export async function deleteRsvp(id: string): Promise<Result> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rsvps")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("Jawaban gagal dihapus:", error.code, error.message);
    return { error: "Jawaban gagal dihapus. Silakan coba lagi." };
  }
  if (data.length === 0) return { error: GONE };
  revalidatePath("/dashboard", "layout");
  return {};
}
