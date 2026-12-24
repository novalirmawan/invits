"use client";

import { useState } from "react";

const inputClass =
  "mt-1.5 block min-h-12 w-full rounded-lg border border-stone-400 bg-white px-3.5 text-base outline-offset-2 focus-visible:outline-2 focus-visible:outline-minimalis-sage";

export function NameField({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="block font-medium">
      Nama
      <input
        name="name"
        autoComplete="name"
        required
        maxLength={100}
        defaultValue={defaultValue}
        className={inputClass}
      />
    </label>
  );
}

export function EmailField({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="block font-medium">
      Email
      <input
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={defaultValue}
        className={inputClass}
      />
    </label>
  );
}

type PasswordFieldProps = {
  label?: string;
  /** Password baru punya syarat panjang. */
  isNew?: boolean;
};

export function PasswordField({
  label = "Password",
  isNew = false,
}: PasswordFieldProps) {
  const [isShown, setIsShown] = useState(false);
  return (
    <div>
      <label htmlFor="password" className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={isShown ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          autoCapitalize="none"
          required
          minLength={isNew ? 8 : undefined}
          aria-describedby={isNew ? "password-hint" : undefined}
          className={`${inputClass} pr-24`}
        />
        <button
          type="button"
          onClick={() => setIsShown(!isShown)}
          className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-minimalis-sage"
        >
          {isShown ? "Tutup" : "Lihat"}
          <span className="sr-only"> password</span>
        </button>
      </div>
      {isNew && (
        <p id="password-hint" className="mt-1.5 text-sm text-stone-600">
          Minimal 8 karakter.
        </p>
      )}
    </div>
  );
}

export function FormError({ children }: { children?: string }) {
  return (
    <p role="alert" className="text-red-800 empty:hidden">
      {children}
    </p>
  );
}

type SubmitButtonProps = { isPending: boolean; children: string };

export function SubmitButton({ isPending, children }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="min-h-12 w-full rounded-lg bg-minimalis-sage px-5 font-semibold text-white disabled:opacity-60"
    >
      {isPending ? "Memproses…" : children}
    </button>
  );
}
