import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/account/reset-password-form";
import { AccountHeading } from "@/components/account/account-heading";

export const metadata: Metadata = { title: "Password baru | Invits" };

export default function ResetPasswordPage() {
  return (
    <>
      <AccountHeading title="Buat password baru" />
      <ResetPasswordForm />
    </>
  );
}
