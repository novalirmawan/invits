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
    loveStory: content.loveStory.map(({ photo, ...story }, index) => ({
      ...story,
      id: `cerita-${index + 1}`,
      photoUrl: photoUrl(photo),
    })),
    gallery: photos.gallery.flatMap(({ id, path, caption }) => {
      const url = photoUrl(path);
      return url ? [{ id, url, caption }] : [];
    }),
    music,
    gifts: gifts.map(toGift),
  };
}

/** Nama yang belum diisi diberi pengganti sementara. */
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
    photoUrl: uploadedPhotoUrl,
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

export type MissingItem = {
  label: string;
  path: string;
  /** Harus diisi sebelum undangan bisa terbit */
  isRequired: boolean;
};

/** Isian yang masih kosong, beserta halaman untuk mengisinya. */
export function getMissingItems({
  content,
  events,
  photos,
}: Pick<Source, "content" | "events" | "photos">): MissingItem[] {
  const candidates: [isFilled: unknown, MissingItem][] = [
    [
      content.bride.fullName && content.bride.nickname,
      { label: "Nama mempelai wanita", path: "/mempelai", isRequired: true },
    ],
    [
      content.groom.fullName && content.groom.nickname,
      { label: "Nama mempelai pria", path: "/mempelai", isRequired: true },
    ],
    [events.length > 0, { label: "Acara", path: "/acara", isRequired: true }],
    [
      photos.bride,
      { label: "Foto mempelai wanita", path: "/foto", isRequired: false },
    ],
    [
      photos.groom,
      { label: "Foto mempelai pria", path: "/foto", isRequired: false },
    ],
  ];
  return candidates.flatMap(([isFilled, item]) => (isFilled ? [] : [item]));
}
