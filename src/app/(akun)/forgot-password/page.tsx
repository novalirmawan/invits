import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/account/forgot-password-form";
import { AccountHeading } from "@/components/account/account-heading";
import { textLinkClass } from "@/components/form-styles";

export const metadata: Metadata = { title: "Lupa password | Invits" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AccountHeading title="Lupa password" />
      <ForgotPasswordForm />
      <Link
        href="/login"
        className={`${textLinkClass} mt-5`}
      >
        Kembali ke halaman Masuk
      </Link>
    </>
  );
}
