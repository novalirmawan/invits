"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { sampleInvitation } from "@/data/sample-invitation";
import { requireAdmin } from "@/lib/admin";
import { readContent } from "@/lib/invitation-content";
import { removeInvitation } from "@/lib/remove-invitation";
import { createClient } from "@/lib/supabase/server";
import { getDemoThemeId, themeDemoTag } from "@/lib/theme-demo";
import { themes } from "@/themes";
import type { AdminState } from "../actions";

/** Isi awal demo baru, sama dengan contoh bawaan. */
function initialDemo(themeName: string) {
  const { events, gifts, mainEventId } = sampleInvitation;
  return {
    title: `Demo ${themeName}`,
    content: readContent(sampleInvitation),
    events: events.map((event, index) => ({
      name: event.name,
      starts_at: event.startsAt,
      ends_at: event.endsAt,
      time_zone: event.timeZone,
      venue: event.venue,
      address: event.address,
      maps_url: event.mapsUrl,
      is_main: event.id === mainEventId,
      sort_order: index,
    })),
    gifts: gifts.map((gift, index) => ({
      type: gift.type,
      holder: gift.holder,
      ...(gift.type === "address"
        ? { address: gift.address }
        : { provider: gift.provider, account_number: gift.number }),
      sort_order: index,
    })),
  };
}

/** Buka editor demo sebuah tema. Isinya dibuat dulu kalau belum ada. */
export async function openThemeDemo(themeId: string): Promise<AdminState> {
  await requireAdmin();
  const theme = themes.find(({ slug }) => slug === themeId);
  if (!theme) return { error: "Tema ini belum punya halaman demo." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_open_demo", {
    target_theme: themeId,
    initial: initialDemo(theme.name),
  });
  if (error) {
    console.error("Demo tema gagal dibuka:", error.code, error.message);
    return {
      // PGRST202: fungsinya belum ada di database.
      error:
        error.code === "PGRST202"
          ? "Jalankan SQL demo tema di Supabase dulu, lalu coba lagi."
          : "Demo gagal dibuka. Muat ulang, lalu coba lagi.",
    };
  }
  updateTag(themeDemoTag(themeId));
  revalidatePath("/admin", "layout");
  redirect(`/dashboard/invitations/${data}`);
}

/** Hapus isi demo beserta fotonya. Demonya kembali memakai contoh bawaan. */
export async function resetThemeDemo(
  invitationId: string,
): Promise<AdminState> {
  await requireAdmin();
  const themeId = await getDemoThemeId(invitationId);
  if (!themeId) return { error: "Demo tidak ditemukan. Muat ulang halaman." };
  if (!(await removeInvitation(invitationId))) {
    return { error: "Demo gagal dikembalikan. Silakan coba lagi." };
  }
  updateTag(themeDemoTag(themeId));
  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin", "layout");
  redirect("/admin/katalog");
}
