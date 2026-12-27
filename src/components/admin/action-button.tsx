"use client";

import { useActionState } from "react";
import type { AdminState } from "@/app/admin/actions";
import { LogoMark } from "@/components/brand/logo-mark";
import { errorClass, smallButtonClass } from "@/components/form-styles";

type Props = {
  action: () => Promise<AdminState>;
  label: string;
  /** Nama yang diubah, dibaca pembaca layar */
  subject: string;
  /** Ditanyakan dulu sebelum dijalankan */
  question?: string;
  isDanger?: boolean;
};

export function ActionButton({
  action,
  label,
  subject,
  question,
  isDanger,
}: Props) {
  const [state, submit, isPending] = useActionState(action, {});
  return (
    <form
      action={submit}
      onSubmit={(event) => {
        if (question && !confirm(question)) event.preventDefault();
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        className={`${smallButtonClass} mt-2.5 ${isDanger ? "text-red-800" : ""}`}
      >
        {isPending && <LogoMark className="logo-memuat h-4 w-auto" />}
        {label}
        <span className="sr-only"> {subject}</span>
      </button>
      <p role="alert" className={`${errorClass} mt-2 text-sm`}>
        {state.error}
      </p>
    </form>
  );
}
