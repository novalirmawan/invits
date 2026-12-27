"use client";

import { useState, useTransition } from "react";
import {
  deleteRsvp,
  setWishVisibility,
} from "@/app/dashboard/invitations/rsvp-actions";
import { errorClass, smallButtonClass } from "@/components/form-styles";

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
      <div className="mt-3 flex flex-wrap gap-2.5">
        {hasMessage && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => setWishVisibility(id, !isVisible))}
            className={smallButtonClass}
          >
            <span>
              {isVisible ? "Sembunyikan" : "Tampilkan"}
              <span className="sr-only"> ucapan dari {name}</span>
            </span>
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
          className={`${smallButtonClass} text-red-800`}
        >
          <span>
            Hapus<span className="sr-only"> jawaban dari {name}</span>
          </span>
        </button>
      </div>
      <p role="alert" className={`${errorClass} mt-3 text-sm`}>
        {error}
      </p>
    </>
  );
}
