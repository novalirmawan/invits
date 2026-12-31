import type { Guest } from "./guest-input";
import type { InvitationContent } from "./invitation-content";

export const MAX_MESSAGE_LENGTH = 1000;
/** Diganti nama tamu dan link pribadinya saat pesan dibuat. */
export const NAME_TOKEN = "{nama}";
export const LINK_TOKEN = "{link}";

export function defaultGuestMessage({ bride, groom }: InvitationContent) {
  const couple = [bride, groom]
    .map(({ nickname, fullName }) => nickname || fullName)
    .filter(Boolean)
    .join(" & ");
  return `Kepada Yth. ${NAME_TOKEN}

Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di pernikahan kami.

Detail acara bisa dilihat di undangan berikut:
${LINK_TOKEN}

Merupakan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.

Terima kasih,
${couple}`.trim();
}

/** Contoh: https://alamat/rina-dan-budi?to=Pak+Joko&k=x7Kp2mQa */
export function guestLink(
  invitationUrl: string,
  { name, code }: Pick<Guest, "name" | "code">,
): string {
  return `${invitationUrl}?${new URLSearchParams({ to: name, k: code })}`;
}

export function fillGuestMessage(
  message: string,
  { name, link }: { name: string; link: string },
): string {
  return message.replaceAll(NAME_TOKEN, () => name).replaceAll(LINK_TOKEN, () => link);
}

/** Tanpa nomor, WhatsApp meminta pengguna memilih kontaknya. */
export function whatsAppUrl(text: string, phone: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
