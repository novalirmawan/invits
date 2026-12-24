import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountForm } from "@/components/account/account-form";
import { login } from "../actions";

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
]);

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="mt-6 text-2xl font-semibold">Masuk</h1>
      <Suspense>
        <Notice searchParams={searchParams} />
      </Suspense>
      <AccountForm mode="login" action={login} />
      <Link
        href="/forgot-password"
        className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Lupa password?
      </Link>
      <p className="mt-1">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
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
    <p role="status" className="mt-5 rounded-lg bg-minimalis-kabut p-4">
      {notice}
    </p>
  );
}
