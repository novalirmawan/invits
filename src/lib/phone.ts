export const PHONE_ERROR =
  "Nomor WhatsApp belum benar. Contoh: 0812 3456 7890. Nomor luar negeri diawali + dan kode negara.";

/**
 * Rapikan nomor menjadi angka saja dengan kode negara, misalnya 6281234567890.
 * Hasilnya "" kalau kosong, dan `null` kalau bukan nomor yang benar.
 */
export function parsePhone(text: string): string | null {
  // Nomor yang disalin dari kontak sering membawa spasi dan tanda tak terlihat.
  const clean = text.replace(
    /[\s().\-‐-―\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,
    "",
  );
  if (!clean) return "";
  if (!/^\+?\d+$/.test(clean)) return null;

  let digits = clean.replace(/^\+|^00/, "");
  const hasCountryCode = digits !== clean;
  if (!hasCountryCode) {
    // Excel sering membuang angka 0 di depan, jadi 812… juga diterima.
    if (/^[08]/.test(digits)) digits = `62${digits.replace(/^0/, "")}`;
    else if (!digits.startsWith("62")) return null;
  }
  // +62 0812… sering tertulis begitu, padahal 0-nya tidak dipakai.
  digits = digits.replace(/^620/, "62");

  const pattern = digits.startsWith("62")
    ? /^62[2-9]\d{7,11}$/
    : /^[1-9]\d{7,14}$/;
  return pattern.test(digits) ? digits : null;
}

/** 6281234567890 menjadi 0812-3456-7890, dan nomor luar negeri +6591234567. */
export function formatPhone(digits: string): string {
  if (!digits.startsWith("62")) return digits && `+${digits}`;
  return `0${digits.slice(2)}`.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}
