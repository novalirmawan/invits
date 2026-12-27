import "server-only";

/** Nomor dari Vercel. "0812-..." ikut diterima, walau yang diminta "62...". */
export function getAdminNumber(): string {
  return (process.env.ADMIN_WHATSAPP ?? "")
    .replace(/\D/g, "")
    .replace(/^0/, "62");
}
