"use client";

import { type FormEvent, useState, useTransition } from "react";
import { saveGuestMessage } from "@/app/dashboard/invitations/guest-actions";
import {
  cardClass,
  cardTitleClass,
  errorClass,
  inputClass,
  primaryButtonClass,
  successClass,
  textLinkClass,
} from "@/components/form-styles";
import {
  fillGuestMessage,
  LINK_TOKEN,
  MAX_MESSAGE_LENGTH,
  NAME_TOKEN,
} from "@/lib/guest-message";

type Props = {
  invitationId: string;
  message: string;
  defaultMessage: string;
  example: { name: string; link: string };
};

export function GuestMessageForm({
  invitationId,
  message,
  defaultMessage,
  example,
}: Props) {
  const [text, setText] = useState(message);
  const [result, setResult] = useState<{ error?: string; message?: string }>(
    {},
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setResult({});
    startTransition(async () => {
      const saved = await saveGuestMessage(
        invitationId,
        // Pesan bawaan tidak disimpan, supaya ikut berubah bersama nama.
        text.trim() === defaultMessage ? "" : text,
      ).catch(() => ({
        error: "Gagal. Periksa internet Anda, lalu coba lagi.",
      }));
      // Dalam transisi, supaya "Pesan tersimpan" baru muncul setelah tombol
      // Kirim di daftar tamu memakai pesan yang baru.
      startTransition(() => setResult(saved));
    });
  }

  return (
    <details className={cardClass}>
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <span className={cardTitleClass}>Pesan undangan WhatsApp</span>
        <span className="underline decoration-invits-taupe underline-offset-4">
          Ubah
        </span>
      </summary>
      <form onSubmit={handleSubmit} className="pt-4">
        <label htmlFor="guest-message" className="font-medium">
          Isi pesan
        </label>
        <p id="guest-message-hint" className="text-sm text-invits-redup">
          {NAME_TOKEN} otomatis menjadi nama tamu, dan {LINK_TOKEN} menjadi link
          pribadinya. Jangan hapus {LINK_TOKEN}.
        </p>
        <textarea
          id="guest-message"
          rows={12}
          required
          maxLength={MAX_MESSAGE_LENGTH}
          aria-describedby="guest-message-hint"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setResult({});
          }}
          className={`${inputClass} py-2.5`}
        />
        <p className="mt-5 font-medium">Contoh untuk {example.name}</p>
        <p className="mt-1.5 rounded-2xl bg-invits-krem p-4 whitespace-pre-line wrap-anywhere">
          {fillGuestMessage(text, example)}
        </p>
        <p role="alert" className={`${errorClass} mt-4`}>
          {result.error}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
          <button
            type="submit"
            disabled={isPending}
            className={primaryButtonClass}
          >
            {isPending ? "Menyimpan…" : "Simpan Pesan"}
          </button>
          {text !== defaultMessage && (
            <button
              type="button"
              onClick={() => {
                setText(defaultMessage);
                setResult({});
              }}
              className={textLinkClass}
            >
              Pakai pesan bawaan
            </button>
          )}
        </div>
        <p role="status" className={`${successClass} mt-3`}>
          {result.message}
        </p>
      </form>
    </details>
  );
}
