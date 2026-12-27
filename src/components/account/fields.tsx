"use client";

import { useState } from "react";
import {
  errorClass,
  inputClass,
  primaryButtonClass,
} from "@/components/form-styles";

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
          className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-invits-cokelat"
        >
          {isShown ? "Tutup" : "Lihat"}
          <span className="sr-only"> password</span>
        </button>
      </div>
      {isNew && (
        <p id="password-hint" className="mt-1.5 text-sm text-invits-redup">
          Minimal 8 karakter.
        </p>
      )}
    </div>
  );
}

export function FormError({ children }: { children?: string }) {
  return (
    <p role="alert" className={errorClass}>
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
      className={`${primaryButtonClass} w-full`}
    >
      {isPending ? "Memproses…" : children}
    </button>
  );
}
