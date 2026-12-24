import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cookieOptions, supabaseKey, supabaseUrl } from "./config";

/** Buat klien baru di setiap permintaan. Jangan dipakai bersama. */
export async function createClient() {
  // Supabase membandingkan masa berlaku sesi dengan jam sekarang, jadi jangan
  // dijalankan saat Next.js menyiapkan halaman lebih awal.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Halaman tidak boleh menulis cookie. Sesi diperbarui di proxy.ts.
        }
      },
    },
  });
}

/**
 * Klien tanpa cookie untuk lupa password. Alur "implicit" membuat link email
 * bisa dibuka di browser mana pun, misalnya browser di dalam Gmail.
 */
export function createStatelessClient() {
  return createPlainClient(supabaseUrl, supabaseKey, {
    auth: {
      flowType: "implicit",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
