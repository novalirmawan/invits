"use client";

import { useActionState, useEffect } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { errorClass, primaryButtonClass } from "@/components/form-styles";

type Props = { action: () => Promise<SaveState>; label: string };

export function PayButton({ action, label }: Props) {
  const [state, submit, isPending] = useActionState(action, {});

  // Kembali dari halaman bayar memunculkan halaman lama yang dibekukan
  // browser, lengkap dengan tombol yang masih "Membuka…".
  useEffect(() => {
    const reload = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", reload);
    return () => window.removeEventListener("pageshow", reload);
  }, []);

  return (
    <form action={submit}>
      <p role="alert" className={`${errorClass} mb-3`}>
        {state.error}
      </p>
      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full sm:w-auto`}
      >
        {isPending ? "Membuka halaman bayar…" : label}
      </button>
    </form>
  );
}
