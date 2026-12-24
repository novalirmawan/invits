import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/account/account-form";
import { register } from "../actions";

export const metadata: Metadata = { title: "Daftar | Invits" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mt-6 text-2xl font-semibold">Buat akun</h1>
      <AccountForm mode="register" action={register} />
      <p className="mt-6">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Masuk
        </Link>
      </p>
    </>
  );
}
