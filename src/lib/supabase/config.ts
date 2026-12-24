import type { CookieOptionsWithName } from "@supabase/ssr";

// Kedua nilai ini boleh publik. Data dijaga oleh Row Level Security.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// Sesi hanya dibaca server, jadi skrip di browser tidak perlu melihatnya.
export const cookieOptions: CookieOptionsWithName = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};
