"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import {
  cleanGuestName,
  guestKey,
  MAX_GROUP_LENGTH,
  parseGuestLines,
} from "@/lib/guest-input";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import { getMyGuests } from "@/lib/invitations";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string; message?: string };

const GONE = "Tamu ini sudah tidak ada. Muat ulang halaman.";

function errorMessage(error: PostgrestError): string {
  if (error.message.includes("sudah berisi 1.000 nama")) {
    return "Daftar tamu maksimal 1.000 nama. Tidak ada yang ditambahkan.";
  }
  console.error("Daftar tamu gagal disimpan:", error.code, error.message);
  return "Daftar tamu gagal disimpan. Silakan coba lagi.";
}

function readGroup(value: unknown): string {
  const text = typeof value === "string" ? value : "";
  return text.replace(/\s+/g, " ").trim();
}

/** Tambah satu atau banyak tamu. Yang sudah ada di daftar dilewati. */
export async function addGuests(
  invitationId: string,
  text: string,
  groupInput: string,
): Promise<Result> {
  const group = readGroup(groupInput);
  const { names, tooLong } = parseGuestLines(String(text));
  if (group.length > MAX_GROUP_LENGTH) {
    return { error: `Nama grup maksimal ${MAX_GROUP_LENGTH} huruf.` };
  }
  if (tooLong.length > 0) {
    return {
      error: `Nama maksimal ${MAX_NAME_LENGTH} huruf. Pisahkan setiap nama dengan baris baru. Yang terlalu panjang: "${tooLong[0].slice(0, 40)}…"`,
    };
  }
  if (names.length === 0) return { error: "Isi minimal satu nama." };

  const existing = await getMyGuests(invitationId);
  if (!existing) return { error: "Undangan tidak ditemukan." };

  const known = new Set(existing.map(guestKey));
  const added = names.filter((name) => {
    const key = guestKey({ name, group });
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
  const skipped = names.length - added.length;
  if (added.length === 0) {
    return { error: "Semua nama itu sudah ada di daftar." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("guests").insert(
    added.map((name) => ({
      invitation_id: invitationId,
      name,
      group_name: group || null,
    })),
  );
  if (error) return { error: errorMessage(error) };

  revalidatePath("/dashboard", "layout");
  return {
    message: `${added.length} tamu ditambahkan.${
      skipped > 0 ? ` ${skipped} nama dilewati karena sudah ada.` : ""
    }`,
  };
}

// RLS memastikan hanya tamu di undangan milik sendiri yang bisa berubah.

export async function updateGuest(
  id: string,
  nameInput: string,
  groupInput: string,
): Promise<Result> {
  await getCurrentUser();
  const name = cleanGuestName(String(nameInput));
  const group = readGroup(groupInput);
  if (!name) return { error: `Isi nama, maksimal ${MAX_NAME_LENGTH} huruf.` };
  if (group.length > MAX_GROUP_LENGTH) {
    return { error: `Nama grup maksimal ${MAX_GROUP_LENGTH} huruf.` };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guests")
    .update({ name, group_name: group || null })
    .eq("id", id)
    .select("id");
  if (error) return { error: errorMessage(error) };
  if (data.length === 0) return { error: GONE };
  revalidatePath("/dashboard", "layout");
  return {};
}

export async function deleteGuest(id: string): Promise<Result> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guests")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return { error: errorMessage(error) };
  if (data.length === 0) return { error: GONE };
  revalidatePath("/dashboard", "layout");
  return {};
}
