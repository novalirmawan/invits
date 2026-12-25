import "server-only";
import { headers } from "next/headers";

/** Alamat utama situs tanpa garis miring di akhir. */
export async function getSiteUrl(): Promise<string> {
  // Diisi otomatis oleh Vercel, dan ikut berubah saat domain asli dipasang.
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (domain) return `https://${domain}`;
  return `http://${(await headers()).get("host")}`;
}
