"use client";

import { useActionState, useState } from "react";
import type { AccountFormState } from "@/app/(akun)/actions";

const inputClass =
  "mt-1.5 block min-h-12 w-full rounded-lg border border-stone-400 bg-white px-3.5 text-base outline-offset-2 focus-visible:outline-2 focus-visible:outline-minimalis-sage";

type Props = {
  mode: "login" | "register";
  action: (
    state: AccountFormState,
    formData: FormData,
  ) => Promise<AccountFormState>;
};

export function AccountForm({ mode, action }: Props) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [isPasswordShown, setIsPasswordShown] = useState(false);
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
      {isRegister && (
        <label className="block font-medium">
          Nama
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            defaultValue={state.name}
            className={inputClass}
          />
        </label>
      )}
      <label className="block font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className={inputClass}
        />
      </label>
      <div>
        <label htmlFor="password" className="font-medium">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={isPasswordShown ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            autoCapitalize="none"
            required
            minLength={isRegister ? 8 : undefined}
            aria-describedby={isRegister ? "password-hint" : undefined}
            className={`${inputClass} pr-24`}
          />
          <button
            type="button"
            onClick={() => setIsPasswordShown(!isPasswordShown)}
            className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-minimalis-sage"
          >
            {isPasswordShown ? "Tutup" : "Lihat"}
            <span className="sr-only"> password</span>
          </button>
        </div>
        {isRegister && (
          <p id="password-hint" className="mt-1.5 text-sm text-stone-600">
            Minimal 8 karakter.
          </p>
        )}
      </div>
      <p role="alert" className="text-red-800 empty:hidden">
        {state.error}
      </p>
      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-lg bg-minimalis-sage px-5 font-semibold text-white disabled:opacity-60"
      >
        {isPending ? "Memproses…" : isRegister ? "Buat Akun" : "Masuk"}
      </button>
    </form>
  );
}
