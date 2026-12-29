export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 60;

/** Sama dengan aturan invitations_slug_reserved di database. */
export const reservedSlugs = new Set([
  "admin",
  "login",
  "register",
  "dashboard",
  "demo",
  "api",
  "pricing",
  "faq",
  "terms",
  "privacy",
  "forgot-password",
  "reset-password",
  "auth",
  "logout",
  "musik",
  "www",
  "help",
  "support",
  "invits",
]);

/** Ubah teks bebas menjadi alamat link: "Rina & Budi" jadi "rina-dan-budi". */
export function toSlug(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/, "");
}

/** Alamat yang diketik ulang. Boleh diawali "/" seperti yang tampil di layar. */
export function toTypedSlug(input: string): string {
  return input.trim().toLowerCase().replace(/^\//, "");
}
