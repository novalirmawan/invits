"use client";

import { useActionState } from "react";
import type { AdminState } from "@/app/admin/actions";
import { errorClass } from "@/components/form-styles";

type Props = { title: string; action: () => Promise<AdminState> };

export function SuspendForm({ title, action }: Props) {
  const [state, submit, isPending] = useActionState(action, {});
  return (
    <form
      action={submit}
      onSubmit={(event) => {
        if (
          !confirm(
            `Nonaktifkan "${title}"? Tamu langsung tidak bisa membukanya.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <p role="alert" className={`${errorClass} mt-4`}>
        {state.error}
      </p>
      <button
        type="submit"
        disabled={isPending}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full border border-red-300 bg-white px-6 font-medium text-red-800 transition-colors hover:bg-red-50 disabled:opacity-60 motion-reduce:transition-none sm:w-auto"
      >
        {isPending ? "Menonaktifkan…" : "Nonaktifkan Undangan"}
      </button>
    </form>
  );
}
