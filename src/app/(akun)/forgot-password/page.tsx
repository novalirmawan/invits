import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/account/forgot-password-form";

export const metadata: Metadata = { title: "Lupa password | Invits" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mt-6 text-2xl font-semibold">Lupa password</h1>
      <ForgotPasswordForm />
      <Link
        href="/login"
        className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Kembali ke halaman Masuk
      </Link>
    </>
  );
}
