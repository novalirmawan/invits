import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions, supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// Memperbarui sesi dan mengarahkan pengunjung sejak awal. Ini bukan pengaman
// utama: setiap halaman tetap memeriksa akun, dan database dijaga RLS.
export async function proxy(request: NextRequest) {
  if (!supabaseUrl || !supabaseKey) {
    return new NextResponse(
      "Akun belum bisa dipakai: NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belum diisi di Vercel.",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");

  if (request.method === "GET" && isSignedIn !== isDashboard) {
    const redirect = NextResponse.redirect(
      new URL(isDashboard ? "/login" : "/dashboard", request.url),
    );
    // Cookie sesi yang baru diperbarui harus ikut terbawa.
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
