import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountForm } from "@/components/account/account-form";
import { register } from "../actions";
import { AccountHeading } from "@/components/account/account-heading";
import { GoogleLogin } from "@/components/account/google-login";
import { PendingDraftNotice } from "@/components/account/pending-draft-notice";
import { textLinkClass } from "@/components/form-styles";
import { isGoogleLoginReady } from "@/lib/google-login";

export const metadata: Metadata = { title: "Daftar | Invits" };

export default function RegisterPage() {
  return (
    <>
      <AccountHeading title="Buat akun">
        Coba gratis 3 hari untuk satu undangan.
      </AccountHeading>
      <Suspense>
        <PendingDraftNotice />
      </Suspense>
      {isGoogleLoginReady && <GoogleLogin />}
      <AccountForm mode="register" action={register} />
      <p className="mt-7 border-t border-invits-garis pt-4">
        Sudah punya akun?{" "}
        <Link href="/login" className={textLinkClass}>
          Masuk
        </Link>
      </p>
    </>
  );
}
