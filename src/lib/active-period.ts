/** Pilihan masa aktif saat admin mengaktifkan undangan, dalam bulan. */
export const activeMonths = [1, 3, 6, 12] as const;

/** Lanjutkan sisa waktu yang ada tanpa menambah */
export const KEEP_EXPIRY = "tetap";
export const CUSTOM_DATE = "tanggal";

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Masa aktif baru, dihitung dari akhir masa aktif sekarang kalau masih tersisa.
 * Tanggal mengikuti WIB. 31 Januari ditambah 1 bulan menjadi akhir Februari.
 */
export function extendExpiry(
  expiresAt: string | null,
  months: number,
  now: number,
): string {
  const base = Math.max(now, expiresAt ? Date.parse(expiresAt) : 0);
  const date = new Date(base + JAKARTA_OFFSET_MS);
  const day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + months);
  // Tanggalnya tidak ada di bulan itu, jadi mundur ke hari terakhir.
  if (date.getUTCDate() !== day) date.setUTCDate(0);
  return new Date(date.getTime() - JAKARTA_OFFSET_MS).toISOString();
}

/** Akhir hari itu dalam WIB. `null` kalau tanggalnya tidak sah. */
export function endOfDay(date: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const time = Date.parse(`${date}T23:59:59+07:00`);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}
