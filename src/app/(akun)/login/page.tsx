import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountForm } from "@/components/account/account-form";
import { login } from "../actions";
import { AccountHeading } from "@/components/account/account-heading";
import { GoogleLogin } from "@/components/account/google-login";
import { PendingDraftNotice } from "@/components/account/pending-draft-notice";
import { noticeClass, textLinkClass } from "@/components/form-styles";
import { isGoogleLoginReady } from "@/lib/google-login";

export const metadata: Metadata = { title: "Masuk | Invits" };

const notices = new Map([
  [
    "email-terkonfirmasi",
    "Email Anda sudah dikonfirmasi. Silakan masuk dengan password Anda.",
  ],
  [
    "link-tidak-berlaku",
    "Link ini sudah dipakai atau kedaluwarsa. Coba masuk dulu. Kalau belum bisa, daftar lagi dengan email yang sama.",
  ],
  ["google-batal", "Masuk dengan Google dibatalkan. Anda bisa mencoba lagi."],
  [
    "google-gagal",
    "Masuk dengan Google belum berhasil. Coba lagi, atau masuk dengan email dan password.",
  ],
]);

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <AccountHeading title="Masuk">
        Lanjutkan menyusun undangan Anda.
      </AccountHeading>
      <Suspense>
        <Notice searchParams={searchParams} />
        <PendingDraftNotice />
      </Suspense>
      {isGoogleLoginReady && <GoogleLogin />}
      <AccountForm mode="login" action={login} />
      <Link href="/forgot-password" className={`${textLinkClass} mt-3`}>
        Lupa password?
      </Link>
      <p className="mt-3 border-t border-invits-garis pt-4">
        Belum punya akun?{" "}
        <Link href="/register" className={textLinkClass}>
          Daftar
        </Link>
      </p>
    </>
  );
}

async function Notice({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { pesan } = await searchParams;
  const notice = typeof pesan === "string" && notices.get(pesan);
  if (!notice) return null;
  return (
    <p role="status" className={`${noticeClass} mt-5`}>
      {notice}
    </p>
  );
}
