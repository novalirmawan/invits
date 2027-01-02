import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./config";

const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";

export const hasSecretKey = Boolean(supabaseUrl && secretKey);

/**
 * Klien yang melewati Row Level Security. Hanya untuk mencatat pembayaran
 * (src/lib/payments.ts). Jangan dipakai untuk membaca data pelanggan.
 */
export function createSecretClient() {
  return createClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
