"use client";

import { useState, useTransition } from "react";
import {
  deleteRsvp,
  setWishVisibility,
} from "@/app/dashboard/invitations/rsvp-actions";
import { textLinkClass } from "@/components/form-styles";

type Props = {
  id: string;
  name: string;
  hasMessage: boolean;
  isVisible: boolean;
};

export function RsvpControls({ id, name, hasMessage, isVisible }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function run(action: () => Promise<{ error?: string }>) {
    setError("");
    startTransition(async () => {
      const result = await action().catch(() => ({
        error: "Gagal. Periksa internet Anda, lalu coba lagi.",
      }));
      setError(result.error ?? "");
    });
  }

  return (
    <>
      <div className="mt-1 flex flex-wrap gap-x-5">
        {hasMessage && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => setWishVisibility(id, !isVisible))}
            className={`${textLinkClass} disabled:opacity-60`}
          >
            {isVisible ? "Sembunyikan" : "Tampilkan"}
            <span className="sr-only"> ucapan dari {name}</span>
          </button>
        )}
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            const isSure = confirm(
              `Hapus jawaban dari ${name}? Kehadirannya tidak dihitung lagi, dan ini tidak bisa dibatalkan.`,
            );
            if (isSure) run(() => deleteRsvp(id));
          }}
          className={`${textLinkClass} text-red-800 disabled:opacity-60`}
        >
          Hapus<span className="sr-only"> jawaban dari {name}</span>
        </button>
      </div>
      <p role="alert" className="text-sm text-red-800 empty:hidden">
        {error}
      </p>
    </>
  );
}
