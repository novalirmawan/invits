import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Invitation, Music } from "@/types/invitation";
import { buildInvitation } from "./build-invitation";
import { resolveTrackUrl } from "./custom-music";
import { readContent } from "./invitation-content";
import {
  type CustomMusicRow,
  type EventRow,
  type GiftRow,
  toCustomMusic,
  toEventInput,
  toGiftInput,
} from "./invitation-rows";
import type { InvitationPhotos } from "./photos";
import { createStatelessClient } from "./supabase/server";

type PublicRow = InvitationPhotos &
  CustomMusicRow & {
    theme_id: string;
    content: unknown;
    events: EventRow[];
    gifts: GiftRow[];
    music: Music | null;
  };

/** Undangan yang sedang aktif, seperti yang dilihat tamu. Selain itu `null`. */
export const getPublicInvitation = cache(
  async (
    slug: string,
  ): Promise<{ themeId: string; invitation: Invitation } | null> => {
    await connection();
    const { data, error } = await createStatelessClient()
      .rpc("get_public_invitation", { target_slug: slug.toLowerCase() })
      .overrideTypes<PublicRow | null, { merge: false }>();
    if (error) throw new Error(`Undangan gagal dibaca: ${error.message}`);
    if (!data) return null;

    const row = data as PublicRow;
    return {
      themeId: row.theme_id,
      invitation: buildInvitation({
        content: readContent(row.content),
        events: row.events.map(toEventInput),
        photos: row,
        gifts: row.gifts.map(toGiftInput),
        music:
          toCustomMusic(row) ??
          (row.music
            ? { ...row.music, url: resolveTrackUrl(row.music.url) }
            : undefined),
      }),
    };
  },
);
