import { NextResponse, type NextRequest } from "next/server";
import {
  ATTEMPT_COOKIE,
  ATTEMPT_COOKIE_PATH,
  exchangeGoogleCode,
  isGoogleLoginReady,
  readAttempt,
} from "@/lib/google-login";
import { openAfterSignIn } from "@/lib/pending-draft";
import { createClient } from "@/lib/supabase/server";

/** Tempat Google mengembalikan pengguna setelah memilih akun. */
export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(
    new URL(await signIn(request), request.url),
  );
  response.cookies.set(ATTEMPT_COOKIE, "", {
    path: ATTEMPT_COOKIE_PATH,
    // maxAge: 0 hilang saat Next.js menggabungkannya dengan cookie sesi.
    expires: new Date(0),
  });
  return response;
}

async function signIn(request: NextRequest): Promise<string> {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const attempt = readAttempt(request.cookies.get(ATTEMPT_COOKIE)?.value);

  // Tanpa kecocokan ini, orang lain bisa memasukkan korban ke akun miliknya.
  if (
    !isGoogleLoginReady ||
    !attempt ||
    params.get("state") !== attempt.state
  ) {
    return "/login?pesan=google-gagal";
  }
  if (params.get("error") === "access_denied") {
    return "/login?pesan=google-batal";
  }
  if (!code) return "/login?pesan=google-gagal";

  try {
    const token = await exchangeGoogleCode(
      request.nextUrl.origin,
      code,
      attempt.verifier,
    );
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token,
      nonce: attempt.nonce,
    });
    if (error) throw error;
    return await openAfterSignIn(supabase, data.user);
  } catch (error) {
    console.error("Masuk dengan Google gagal:", error);
    return "/login?pesan=google-gagal";
  }
}
