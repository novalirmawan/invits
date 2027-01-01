import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { sampleInvitation, themeSamples } from "@/data/sample-invitation";
import type { Invitation, Music } from "@/types/invitation";
import { getCurrentUser } from "./current-user";
import { DEMO_MUSIC_TAG, getDemoMusic } from "./demo-music";
import { type PublicRow, toInvitation } from "./public-invitation";
import { invitationTag } from "./refresh-invitation";
import { createClient, createStatelessClient } from "./supabase/server";

// Isi demo setiap tema diedit admin lewat editor undangan. Undangannya sama
// dengan undangan biasa, tetapi dicatat di tabel theme_demos.

/** Penanda simpanan yang dihapus saat demo tema dibuat atau dikembalikan */
export function themeDemoTag(themeId: string): string {
  return `demo-${themeId}`;
}

/** Undangan demo beserta temanya. Kosong untuk pelanggan. */
export const getDemoThemes = cache(async (): Promise<Map<string, string>> => {
  const { isAdmin } = await getCurrentUser();
  if (!isAdmin) return new Map();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("theme_demos")
    .select("theme_id, invitation_id");
  if (error) {
    console.error("Daftar demo tema gagal dibaca:", error.message);
    return new Map();
  }
  return new Map(data.map((row) => [row.invitation_id, row.theme_id]));
});

/** Kode tema kalau undangan ini isi demo. `null` untuk undangan biasa. */
export async function getDemoThemeId(
  invitationId: string,
): Promise<string | null> {
  return (await getDemoThemes()).get(invitationId) ?? null;
}

/** Bagian yang dikosongkan admin diisi contoh bawaan. */
export async function completeDemo(
  invitation: Invitation,
  themeId: string,
): Promise<Invitation> {
  const { bride, groom, events, gallery } = invitation;
  const sample = sampleInvitation;
  const own = themeSamples[themeId];
  const coverPhotoUrl =
    invitation.coverPhotoUrl ?? own?.coverPhotoUrl ?? sample.coverPhotoUrl;
  return {
    ...invitation,
    coverPhotoUrl,
    bride: {
      ...bride,
      photoUrl: bride.photoUrl ?? own?.bridePhotoUrl ?? sample.bride.photoUrl,
    },
    groom: {
      ...groom,
      photoUrl: groom.photoUrl ?? own?.groomPhotoUrl ?? sample.groom.photoUrl,
    },
    ...(events.length === 0 && {
      events: sample.events,
      mainEventId: sample.mainEventId,
    }),
    gallery:
      gallery.length > 0
        ? gallery
        : (own?.gallery ??
          sample.gallery.map((photo, index) =>
            // Foto pertama mengikuti pasangan di demo ini.
            index === 0
              ? {
                  ...photo,
                  url: coverPhotoUrl ?? photo.url,
                  caption: `${bride.nickname} dan ${groom.nickname}`,
                }
              : photo,
          )),
    music: invitation.music ?? (await getSharedMusic()),
  };
}

async function getSharedMusic(): Promise<Music | undefined> {
  return (await getDemoMusic()) ?? sampleInvitation.music;
}

/** Isi halaman demo sebuah tema, disimpan supaya halamannya tetap cepat. */
export async function getThemeDemo(themeId: string): Promise<Invitation> {
  "use cache";
  cacheTag(themeDemoTag(themeId), DEMO_MUSIC_TAG);
  try {
    const { data, error } = await createStatelessClient()
      .rpc("get_theme_demo", { target_theme: themeId })
      .overrideTypes<(PublicRow & { id: string }) | null, { merge: false }>();
    if (error) throw new Error(error.message);
    cacheLife("days");
    if (data) {
      const row = data as PublicRow & { id: string };
      cacheTag(invitationTag(row.id));
      return await completeDemo(toInvitation(row), themeId);
    }
  } catch (error) {
    console.error("Demo tema gagal dibaca:", error);
    cacheLife("minutes");
  }
  const { bride, groom, loveStory } = sampleInvitation;
  const storyPhotoUrls = themeSamples[themeId]?.storyPhotoUrls;
  return completeDemo(
    {
      ...sampleInvitation,
      coverPhotoUrl: undefined,
      gallery: [],
      bride: { ...bride, photoUrl: undefined },
      groom: { ...groom, photoUrl: undefined },
      loveStory: loveStory.map((item, index) => ({
        ...item,
        photoUrl: storyPhotoUrls?.[index],
      })),
    },
    themeId,
  );
}
