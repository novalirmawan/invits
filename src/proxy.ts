import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions, supabaseKey, supabaseUrl } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    /^\/(login|register|undangan\/baru|(dashboard|admin)(\/.*)?)$/.test(
      pathname,
    )
  ) {
    return handleAccount(request);
  }
  // Bisa dibuka dengan atau tanpa masuk akun.
  if (/^\/(privacy|terms|(forgot|reset)-password)$/.test(pathname)) {
    return NextResponse.next();
  }
  return showInvitation(request);
}

/** "/rina-dan-budi" menampilkan halaman tamu dengan tema undangan itu. */
async function showInvitation(request: NextRequest) {
  let route: InvitationRoute | null;
  try {
    route = await findInvitation(request.nextUrl.pathname.slice(1));
  } catch (error) {
    console.error("Alamat undangan gagal dicari:", error);
    return new NextResponse(
      "Undangan belum bisa dibuka. Coba muat ulang sebentar lagi.",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }
  // Next.js menampilkan "tidak ditemukan" karena alamatnya memang tidak ada.
  if (!route) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = route.is_active
    ? `/tamu/${route.theme_id}${url.pathname.toLowerCase()}`
    : "/tamu/tidak-aktif";
  return NextResponse.rewrite(url);
}

type InvitationRoute = { theme_id: string; is_active: boolean };

async function findInvitation(slug: string): Promise<InvitationRoute | null> {
  if (!supabaseUrl || !supabaseKey) return null;
  const response = await fetch(
    `${supabaseUrl}/rest/v1/rpc/get_invitation_route`,
    {
      method: "POST",
      headers: { apikey: supabaseKey, "content-type": "application/json" },
      body: JSON.stringify({ target_slug: slug.toLowerCase() }),
    },
  );
  if (!response.ok) throw new Error(`Supabase menjawab ${response.status}`);
  const [route]: InvitationRoute[] = await response.json();
  return route ?? null;
}

// Memperbarui sesi dan mengarahkan pengunjung sejak awal. Ini bukan pengaman
// utama: setiap halaman tetap memeriksa akun, dan database dijaga RLS.
async function handleAccount(request: NextRequest) {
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
  const { pathname } = request.nextUrl;
  const needsAccount = !/^\/(login|register)$/.test(pathname);
  // Formulir undangan baru terbuka untuk semua. Sesinya cukup diperbarui.
  const isOpenToAll = pathname === "/undangan/baru";

  if (request.method === "GET" && !isOpenToAll && isSignedIn !== needsAccount) {
    const redirect = NextResponse.redirect(
      new URL(needsAccount ? "/login" : "/dashboard", request.url),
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
  // Satu kata tanpa titik bisa berupa alamat undangan, contoh "/rina-dan-budi".
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/undangan/baru",
    "/:slug([a-zA-Z0-9-]+)",
  ],
};
