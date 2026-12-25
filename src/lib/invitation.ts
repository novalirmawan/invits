import type { SectionId } from "@/components/invitation/section-nav";
import type { Invitation, InvitationEvent } from "@/types/invitation";

/** Acara untuk hitung mundur dan tanggal di sampul. */
export function getMainEvent(
  invitation: Invitation,
): InvitationEvent | undefined {
  const { events, mainEventId } = invitation;
  return events.find((event) => event.id === mainEventId) ?? events[0];
}

/** Bagian yang masuk menu bawah. Bagian yang datanya kosong dilewati. */
export function getSections(
  invitation: Invitation,
  hasRsvp: boolean,
): SectionId[] {
  const sections: SectionId[] = ["mempelai"];
  if (invitation.events.length > 0) sections.push("acara");
  if (invitation.gallery.length > 0) sections.push("galeri");
  if (hasRsvp) sections.push("rsvp");
  if (invitation.gifts.length > 0) sections.push("hadiah");
  return sections;
}

export function instagramUrl(username: string): string {
  return `https://www.instagram.com/${encodeURIComponent(username)}/`;
}

/** Panjang kata terpanjang, untuk menyesuaikan ukuran nama di sampul. */
export function longestWordLength(text: string): number {
  return Math.max(...text.split(/\s+/).map((word) => word.length));
}
