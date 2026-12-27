"use client";

import { useActionState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { errorClass, primaryButtonClass } from "@/components/form-styles";

export function PublishButton({
  action,
}: {
  action: () => Promise<SaveState>;
}) {
  const [state, submit, isPending] = useActionState(action, {});
  return (
    <form
      action={submit}
      onSubmit={(event) => {
        const isSure = confirm(
          "Mulai uji coba 3 hari sekarang? Uji coba hanya bisa dipakai 1 kali.",
        );
        if (!isSure) event.preventDefault();
      }}
    >
      <p role="alert" className={`${errorClass} mb-3`}>
        {state.error}
      </p>
      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full sm:w-auto`}
      >
        {isPending ? "Menerbitkan…" : "Terbitkan Uji Coba 3 Hari"}
      </button>
    </form>
  );
}
