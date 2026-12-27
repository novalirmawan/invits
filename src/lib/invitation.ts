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
export function getSections(invitation: Invitation): SectionId[] {
  const sections: SectionId[] = ["mempelai"];
  if (invitation.events.length > 0) sections.push("acara");
  if (invitation.gallery.length > 0) sections.push("galeri");
  sections.push("rsvp");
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

/**
 * Ukuran huruf yang mengecil kalau ada kata sangat panjang, supaya kata itu
 * tidak terpotong di HP. `vw` adalah ukuran biasanya di HP.
 */
export function fitLongWord(text: string, vw: number, max: string): string {
  const fitting = Math.min(vw, 144 / longestWordLength(text));
  return `min(${fitting.toFixed(1)}vw, ${max})`;
}

/** Huruf pertama nama panggilan, untuk hiasan inisial. */
export function initial(nickname: string): string {
  return ([...nickname.trim()][0] ?? "").toUpperCase();
}
