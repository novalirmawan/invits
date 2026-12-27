import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/account/account-form";
import { register } from "../actions";
import { AccountHeading } from "@/components/account/account-heading";
import { textLinkClass } from "@/components/form-styles";

export const metadata: Metadata = { title: "Daftar | Invits" };

export default function RegisterPage() {
  return (
    <>
      <AccountHeading title="Buat akun">
        Coba gratis 3 hari untuk satu undangan.
      </AccountHeading>
      <AccountForm mode="register" action={register} />
      <p className="mt-7 border-t border-invits-garis pt-4">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className={textLinkClass}
        >
          Masuk
        </Link>
      </p>
    </>
  );
}
