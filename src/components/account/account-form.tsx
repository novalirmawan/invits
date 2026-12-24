"use client";

import { useActionState } from "react";
import type { AccountFormState } from "@/app/(akun)/actions";
import {
  EmailField,
  FormError,
  NameField,
  PasswordField,
  SubmitButton,
} from "./fields";

type Props = {
  mode: "login" | "register";
  action: (
    state: AccountFormState,
    formData: FormData,
  ) => Promise<AccountFormState>;
};

export function AccountForm({ mode, action }: Props) {
  const [state, formAction, isPending] = useActionState(action, {});
  const isRegister = mode === "register";

  if (state.sentTo) {
    return (
      <div role="status" className="mt-8 rounded-lg bg-minimalis-kabut p-5">
        <h2 className="text-lg font-semibold">Cek email Anda</h2>
        <p className="mt-2 break-words">
          Kami mengirim link konfirmasi ke <strong>{state.sentTo}</strong>. Buka
          link itu untuk mengaktifkan akun. Kalau tidak ada, periksa folder
          spam.
        </p>
        <p className="mt-2">
          Kalau email ini sudah pernah terdaftar, langsung masuk saja.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-5">
      {isRegister && <NameField defaultValue={state.name} />}
      <EmailField defaultValue={state.email} />
      <PasswordField isNew={isRegister} />
      <FormError>{state.error}</FormError>
      <SubmitButton isPending={isPending}>
        {isRegister ? "Buat Akun" : "Masuk"}
      </SubmitButton>
    </form>
  );
}
