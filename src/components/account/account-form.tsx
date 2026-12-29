"use client";

import { useActionState } from "react";
import type { AccountFormState } from "@/app/(akun)/actions";
import { noticeClass } from "@/components/form-styles";
import { ConsentNote } from "./consent-note";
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
      <div role="status" className={`${noticeClass} mt-7`}>
        <h2 className="text-lg font-semibold">Cek email Anda</h2>
        <p className="mt-2 break-words">
          Kami mengirim link konfirmasi ke <strong>{state.sentTo}</strong>. Buka
          link itu untuk mengaktifkan akun. Kalau tidak ada, periksa folder
          spam.
        </p>
        {state.draftTitle && (
          <p className="mt-2 break-words">
            Undangan <strong>{state.draftTitle}</strong> menjadi draf setelah
            Anda masuk.
          </p>
        )}
        <p className="mt-2">
          Kalau email ini sudah pernah terdaftar, langsung masuk saja.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-7 space-y-5">
      {isRegister && <NameField defaultValue={state.name} />}
      <EmailField defaultValue={state.email} />
      <PasswordField isNew={isRegister} />
      {isRegister && <ConsentNote>Dengan membuat akun</ConsentNote>}
      <FormError>{state.error}</FormError>
      <SubmitButton isPending={isPending}>
        {isRegister ? "Buat Akun" : "Masuk"}
      </SubmitButton>
    </form>
  );
}
