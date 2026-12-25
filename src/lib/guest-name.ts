export const MAX_NAME_LENGTH = 80;

/** Kode tamu dari ?k=, atau `null` kalau bentuknya salah. */
export function parseGuestCode(
  value: string | string[] | undefined,
): string | null {
  return typeof value === "string" && /^[A-Za-z0-9]{8}$/.test(value)
    ? value
    : null;
}

/**
 * Merapikan nama tamu dari ?to= karena isi link bisa diubah siapa saja.
 * Hasilnya null bila link tidak berisi nama.
 */
export function parseGuestName(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const clean = (raw ?? "")
    // Buang karakter kontrol dan pembalik arah teks yang tidak terlihat.
    .replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return null;

  const characters = Array.from(clean);
  if (characters.length <= MAX_NAME_LENGTH) return clean;
  return `${characters.slice(0, MAX_NAME_LENGTH - 1).join("").trimEnd()}…`;
}
