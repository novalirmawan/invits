export const DEFAULT_GUEST_NAME = "Tamu Undangan";
const MAX_LENGTH = 80;

/** Merapikan nama tamu dari ?to= karena isi link bisa diubah siapa saja. */
export function parseGuestName(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  const clean = (raw ?? "")
    // Buang karakter kontrol dan pembalik arah teks yang tidak terlihat.
    .replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return DEFAULT_GUEST_NAME;

  const characters = Array.from(clean);
  if (characters.length <= MAX_LENGTH) return clean;
  return `${characters.slice(0, MAX_LENGTH).join("").trimEnd()}…`;
}
