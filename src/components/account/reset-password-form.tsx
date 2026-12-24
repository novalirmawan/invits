"use client";

import Link from "next/link";
import { useActionState, useEffect, useSyncExternalStore } from "react";
import { resetPassword } from "@/app/(akun)/actions";
import { FormError, PasswordField, SubmitButton } from "./fields";

const linkClass =
  "mt-3 inline-flex min-h-11 items-center underline underline-offset-4";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

// Link email menaruh token di belakang tanda "#", yang hanya bisa dibaca
// browser. Token dibiarkan di alamat sampai selesai, supaya halaman masih bisa
// dimuat ulang.
export function ResetPasswordForm() {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => null,
  );
  const [state, formAction, isPending] = useActionState(resetPassword, {});

  useEffect(() => {
    if (state.isDone) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [state.isDone]);

  if (state.isDone) {
    return (
      <div role="status" className="mt-8 rounded-lg bg-minimalis-kabut p-5">
        <p>
          Password berhasil diganti. Demi keamanan, akun Anda dikeluarkan dari
          semua perangkat.
        </p>
        <Link href="/login" className={linkClass}>
          Masuk dengan password baru
        </Link>
      </div>
    );
  }

  if (hash === null) {
    return (
      <p role="status" className="mt-8">
        Memuat…
      </p>
    );
  }

  const params = new URLSearchParams(hash.slice(1));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");

  if (!accessToken || !refreshToken || state.isLinkInvalid) {
    return (
      <div role="alert" className="mt-8 rounded-lg bg-minimalis-kabut p-5">
        <p>
          Link ini tidak lengkap, sudah dipakai, atau kedaluwarsa. Minta link
          baru, lalu buka langsung dari email Anda.
        </p>
        <Link href="/forgot-password" className={linkClass}>
          Minta link baru
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="accessToken" value={accessToken} />
      <input type="hidden" name="refreshToken" value={refreshToken} />
      <PasswordField label="Password baru" isNew />
      <FormError>{state.error}</FormError>
      <SubmitButton isPending={isPending}>Simpan Password</SubmitButton>
    </form>
  );
}
