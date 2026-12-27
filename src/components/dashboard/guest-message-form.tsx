"use client";

import { type FormEvent, useState, useTransition } from "react";
import { saveGuestMessage } from "@/app/dashboard/invitations/guest-actions";
import {
  inputClass,
  primaryButtonClass,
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
  const [result, setResult] = useState<{ error?: string; message?: string }>({});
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
    <details className="mt-10 border-y border-stone-300">
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
        Pesan undangan WhatsApp
        <span className="font-normal underline underline-offset-4">
          Ubah
        </span>
      </summary>
      <form onSubmit={handleSubmit} className="max-w-lg pt-2 pb-6">
        <label htmlFor="guest-message" className="font-medium">
          Isi pesan
        </label>
        <p id="guest-message-hint" className="text-sm text-stone-600">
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
        <p className="mt-1.5 rounded-lg bg-invits-krem p-4 whitespace-pre-line wrap-anywhere">
          {fillGuestMessage(text, example)}
        </p>
        <p role="alert" className="mt-4 text-red-800 empty:hidden">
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
        <p role="status" className="mt-3 empty:hidden">
          {result.message}
        </p>
      </form>
    </details>
  );
}
