import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/account/reset-password-form";

export const metadata: Metadata = { title: "Password baru | Invits" };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="mt-6 text-2xl font-semibold">Buat password baru</h1>
      <ResetPasswordForm />
    </>
  );
}
