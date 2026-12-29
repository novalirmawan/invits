import { NextResponse, type NextRequest } from "next/server";
import { openAfterSignIn } from "@/lib/pending-draft";
import { createClient } from "@/lib/supabase/server";

// Tujuan link konfirmasi email. Supabase sudah mengonfirmasi emailnya sebelum
// mengarahkan ke sini, dan menyertakan "error" kalau linknya tidak berlaku.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let destination = "/login?pesan=link-tidak-berlaku";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    // Gagal kalau link dibuka di browser lain, misalnya browser di dalam Gmail.
    // Emailnya tetap sudah terkonfirmasi, jadi pengguna cukup masuk.
    destination = error
      ? "/login?pesan=email-terkonfirmasi"
      : await openAfterSignIn(supabase, data.user);
  }
  return NextResponse.redirect(new URL(destination, request.url));
}
