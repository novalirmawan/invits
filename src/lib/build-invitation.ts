import type {
  GiftAccount,
  Invitation,
  InvitationEvent,
  Music,
  Person,
} from "@/types/invitation";
import { type EventInput, parseMapsUrl, toIso } from "./event-input";
import type { GiftInput } from "./gift-input";
import type { InvitationContent, PersonContent } from "./invitation-content";
import { type InvitationPhotos, photoUrl } from "./photos";

type Source = {
  content: InvitationContent;
  events: EventInput[];
  photos: InvitationPhotos;
  gifts: GiftInput[];
  music?: Music;
};

/** Ubah isian dari database jadi bentuk data yang dipakai semua tema. */
export function buildInvitation({
  content,
  events,
  photos,
  gifts,
  music,
}: Source): Invitation {
  return {
    eventType: "wedding",
    bride: toPerson(content.bride, "Wanita", photoUrl(photos.bride)),
    groom: toPerson(content.groom, "Pria", photoUrl(photos.groom)),
    coverPhotoUrl: photoUrl(photos.cover),
    openingText: content.openingText,
    closingText: content.closingText,
    mainEventId: events.find(({ isMain }) => isMain)?.id ?? "",
    events: events.flatMap(toEvent),
    loveStory: content.loveStory.map((story, index) => ({
      ...story,
      id: `cerita-${index + 1}`,
    })),
    gallery: photos.gallery.flatMap(({ id, path, caption }) => {
      const url = photoUrl(path);
      return url ? [{ id, url, caption }] : [];
    }),
    music,
    gifts: gifts.map(toGift),
  };
}

/** Nama dan foto yang belum diisi diberi pengganti sementara. */
function toPerson(
  person: PersonContent,
  placeholder: "Wanita" | "Pria",
  uploadedPhotoUrl: string | undefined,
): Person {
  const fullName =
    person.fullName || person.nickname || `Nama Mempelai ${placeholder}`;
  return {
    ...person,
    fullName,
    nickname: person.nickname || person.fullName.split(/\s/)[0] || placeholder,
    photoUrl:
      uploadedPhotoUrl ?? `/demo/mempelai-${placeholder.toLowerCase()}.svg`,
  };
}

function toEvent(event: EventInput): InvitationEvent[] {
  const { id, name, date, timeZone, venue, address } = event;
  const startsAt = toIso(date, event.startTime, timeZone);
  if (!startsAt) return [];
  const place = [venue, address].filter(Boolean).join(", ");
  return [
    {
      id,
      name,
      startsAt,
      endsAt: toIso(date, event.endTime, timeZone) ?? undefined,
      timeZone,
      venue,
      address,
      // Diperiksa lagi, karena pemilik bisa menulis langsung lewat API.
      mapsUrl:
        (event.mapsUrl && parseMapsUrl(event.mapsUrl)) ||
        (place &&
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`),
    },
  ];
}

function toGift({ id, type, ...gift }: GiftInput): GiftAccount {
  const { holder, address, provider, number } = gift;
  return type === "address"
    ? { id, type, holder, address }
    : { id, type, holder, provider, number };
}

export type MissingItem = { label: string; path: string };

/** Isian penting yang masih kosong, beserta halaman untuk mengisinya. */
export function getMissingItems({
  content,
  events,
  photos,
}: Pick<Source, "content" | "events" | "photos">): MissingItem[] {
  const items: MissingItem[] = [];
  const people = [
    ["wanita", content.bride],
    ["pria", content.groom],
  ] as const;
  for (const [label, person] of people) {
    if (!person.fullName || !person.nickname) {
      items.push({ label: `Nama mempelai ${label}`, path: "/mempelai" });
    }
  }
  if (events.length === 0) items.push({ label: "Acara", path: "/acara" });
  if (!photos.bride) items.push({ label: "Foto mempelai wanita", path: "/foto" });
  if (!photos.groom) items.push({ label: "Foto mempelai pria", path: "/foto" });
  return items;
}
