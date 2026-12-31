"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/current-user";
import {
  checkGuestRows,
  type ImportRow,
  MAX_IMPORT_ROWS,
} from "@/lib/guest-import";
import {
  cleanGuestName,
  guestKey,
  MAX_GROUP_LENGTH,
  parseGuestLines,
} from "@/lib/guest-input";
import { LINK_TOKEN, MAX_MESSAGE_LENGTH } from "@/lib/guest-message";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import { getMyGuests } from "@/lib/invitations";
import { parsePhone, PHONE_ERROR } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string; message?: string };

/** Nomor yang dilengkapi bersamaan, supaya 1.000 tamu tetap cepat. */
const PARALLEL_UPDATES = 25;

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

/**
 * Tambah satu atau banyak tamu. Yang sudah ada di daftar dilewati. Nomor hanya
 * bisa diisi kalau tamunya satu.
 */
export async function addGuests(
  invitationId: string,
  text: string,
  groupInput: string,
  phoneInput = "",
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
  const phone = parsePhone(String(phoneInput));
  if (phone === null) return { error: PHONE_ERROR };
  if (phone && names.length > 1) {
    return { error: "Nomor WhatsApp hanya bisa diisi untuk satu nama." };
  }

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
    return {
      error: phone
        ? "Tamu ini sudah ada di daftar. Tekan Ubah pada namanya untuk mengisi nomornya."
        : "Semua nama itu sudah ada di daftar.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("guests").insert(
    added.map((name) => ({
      invitation_id: invitationId,
      name,
      group_name: group || null,
      ...(phone && { whatsapp_number: phone }),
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

/**
 * Simpan baris dari Excel. Dipilah ulang memakai daftar terbaru, jadi file yang
 * sama aman diunggah dua kali.
 */
export async function importGuests(
  invitationId: string,
  input: ImportRow[],
): Promise<Result> {
  if (!Array.isArray(input) || input.length > MAX_IMPORT_ROWS) {
    return { error: "Isi file tidak bisa dibaca. Pilih file-nya sekali lagi." };
  }
  const existing = await getMyGuests(invitationId);
  if (!existing) return { error: "Undangan tidak ditemukan." };

  const rows = input.map((row) => ({
    row: Number(row?.row) || 0,
    name: String(row?.name ?? ""),
    group: String(row?.group ?? ""),
    phone: String(row?.phone ?? ""),
  }));
  const { added, filled } = checkGuestRows(rows, existing);
  if (added.length + filled.length === 0) {
    return { error: "Tidak ada tamu baru di file ini." };
  }

  const supabase = await createClient();
  if (added.length > 0) {
    const { error } = await supabase.from("guests").insert(
      added.map(({ name, group, phone }) => ({
        invitation_id: invitationId,
        name,
        group_name: group || null,
        whatsapp_number: phone || null,
      })),
    );
    if (error) return { error: errorMessage(error) };
  }

  let failed = 0;
  for (let start = 0; start < filled.length; start += PARALLEL_UPDATES) {
    const results = await Promise.all(
      filled.slice(start, start + PARALLEL_UPDATES).map(({ id, phone }) =>
        supabase
          .from("guests")
          .update({ whatsapp_number: phone })
          .eq("id", id)
          // Nomor yang baru saja diisi di HP lain tidak ditimpa.
          .is("whatsapp_number", null),
      ),
    );
    failed += results.filter(({ error }) => error).length;
  }

  revalidatePath("/dashboard", "layout");
  if (failed > 0) {
    return {
      error: `${added.length} tamu ditambahkan, tetapi ${failed} nomor gagal dilengkapi. Tekan tombolnya sekali lagi.`,
    };
  }
  return {
    message: [
      added.length > 0 && `${added.length} tamu ditambahkan.`,
      filled.length > 0 && `${filled.length} nomor dilengkapi.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

// RLS memastikan hanya tamu di undangan milik sendiri yang bisa berubah.

export async function updateGuest(
  id: string,
  nameInput: string,
  groupInput: string,
  phoneInput: string,
): Promise<Result> {
  await requireUser();
  const name = cleanGuestName(String(nameInput));
  const group = readGroup(groupInput);
  if (!name) return { error: `Isi nama, maksimal ${MAX_NAME_LENGTH} huruf.` };
  if (group.length > MAX_GROUP_LENGTH) {
    return { error: `Nama grup maksimal ${MAX_GROUP_LENGTH} huruf.` };
  }
  const phone = parsePhone(String(phoneInput));
  if (phone === null) return { error: PHONE_ERROR };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guests")
    .update({
      name,
      group_name: group || null,
      whatsapp_number: phone || null,
    })
    .eq("id", id)
    .select("id");
  if (error) return { error: errorMessage(error) };
  if (data.length === 0) return { error: GONE };
  revalidatePath("/dashboard", "layout");
  return {};
}

export async function deleteGuest(id: string): Promise<Result> {
  await requireUser();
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

export async function setGuestSent(
  id: string,
  isSent: boolean,
): Promise<Result> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guests")
    .update({ whatsapp_sent_at: isSent ? new Date().toISOString() : null })
    .eq("id", id)
    .select("id");
  if (error) return { error: errorMessage(error) };
  if (data.length === 0) return { error: GONE };
  revalidatePath("/dashboard", "layout");
  return {};
}

/** Teks kosong berarti kembali ke pesan bawaan. */
export async function saveGuestMessage(
  invitationId: string,
  text: string,
): Promise<Result> {
  const user = await requireUser();
  const message = String(text).replace(/\r\n/g, "\n").trim();
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} huruf.` };
  }
  if (message && !message.includes(LINK_TOKEN)) {
    return {
      error: `Pesan harus berisi ${LINK_TOKEN}, supaya tamu mendapat link undangannya.`,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .update({ guest_message: message || null })
    .eq("id", invitationId)
    .eq("user_id", user.id)
    .select("id");
  if (error) {
    console.error("Pesan gagal disimpan:", error.code, error.message);
    return { error: "Pesan gagal disimpan. Silakan coba lagi." };
  }
  if (data.length === 0) return { error: "Undangan tidak ditemukan." };
  revalidatePath("/dashboard", "layout");
  return { message: "Pesan tersimpan." };
}
