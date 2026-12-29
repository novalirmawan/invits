import { connection, NextResponse, type NextRequest } from "next/server";
import {
  ATTEMPT_COOKIE,
  ATTEMPT_COOKIE_PATH,
  createAttempt,
  googleLoginUrl,
  isGoogleLoginReady,
} from "@/lib/google-login";
import { cookieOptions } from "@/lib/supabase/config";

// Hanya alamat utama yang terdaftar di Google. Diisi otomatis oleh Vercel.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export async function GET(request: NextRequest) {
  // Tanpa ini, Next.js menyiapkan satu jawaban saat pemasangan, ketika alamat
  // situsnya belum diketahui, lalu memberikannya ke semua orang.
  await connection();
  if (!isGoogleLoginReady) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (domain && request.nextUrl.host !== domain) {
    return NextResponse.redirect(`https://${domain}/auth/google`);
  }

  const attempt = createAttempt();
  const response = NextResponse.redirect(
    googleLoginUrl(request.nextUrl.origin, attempt),
  );
  response.cookies.set(ATTEMPT_COOKIE, JSON.stringify(attempt), {
    ...cookieOptions,
    path: ATTEMPT_COOKIE_PATH,
    maxAge: 600,
  });
  response.headers.set("cache-control", "no-store");
  return response;
}
