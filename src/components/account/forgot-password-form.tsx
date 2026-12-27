"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/app/(akun)/actions";
import { noticeClass } from "@/components/form-styles";
import { EmailField, FormError, SubmitButton } from "./fields";

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordReset,
    {},
  );

  if (state.sentTo) {
    return (
      <div role="status" className={`${noticeClass} mt-7`}>
        <h2 className="text-lg font-semibold">Cek email Anda</h2>
        <p className="mt-2 break-words">
          Kalau <strong>{state.sentTo}</strong> terdaftar, kami mengirim link
          untuk membuat password baru. Link itu hanya bisa dipakai sekali. Kalau
          tidak ada, periksa folder spam.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-4 space-y-5">
      <p>Tulis email akun Anda. Kami kirim link untuk membuat password baru.</p>
      <EmailField defaultValue={state.email} />
      <FormError>{state.error}</FormError>
      <SubmitButton isPending={isPending}>Kirim Link</SubmitButton>
    </form>
  );
}
