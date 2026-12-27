"use client";

import { errorClass } from "@/components/form-styles";
import { useState, useTransition } from "react";
import {
  finishMusicUpload,
  startMusicUpload,
} from "@/app/dashboard/invitations/music-actions";
import {
  titleFromFile,
  uploadAudio,
  UploadError,
  uploadErrorMessage,
} from "@/lib/upload-audio";
import { FilePicker } from "./file-picker";

type Props = {
  invitationId: string;
  hasCustomMusic: boolean;
  onUploaded: () => void;
};

/** Unggah lagu sendiri. Lagunya langsung terpasang setelah selesai. */
export function MusicUpload({
  invitationId,
  hasCustomMusic,
  onUploaded,
}: Props) {
  const [hasConsent, setHasConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function upload([file]: File[]) {
    setError("");
    setMessage("Memeriksa lagu…");
    startTransition(async () => {
      try {
        const path = await uploadAudio(
          file,
          (format) => startMusicUpload(invitationId, format),
          (percent) => setMessage(`Mengunggah… ${percent}%`),
        );
        const result = await finishMusicUpload(invitationId, {
          path,
          title: titleFromFile(file),
          hasConsent,
        });
        if (result.error) throw new UploadError(result.error);
        setMessage("Lagu tersimpan dan langsung dipakai.");
        // Lagu berikutnya butuh pernyataan baru.
        setHasConsent(false);
        onUploaded();
      } catch (reason) {
        setMessage("");
        setError(uploadErrorMessage(reason));
      }
    });
  }

  return (
    <section
      // Tersimpan sendiri, jadi tidak dihitung sebagai perubahan formulir.
      onChange={(event) => event.stopPropagation()}
      className="mt-5 rounded-2xl bg-invits-krem p-4 sm:p-5"
    >
      <h2 className="font-semibold">Pakai lagu sendiri</h2>
      <p className="mt-1 text-sm text-invits-redup">
        File MP3 atau M4A, paling besar 10 MB.
        {hasCustomMusic && " Lagu Anda yang lama akan dihapus saat diganti."}
      </p>
      <label className="my-2 flex min-h-11 items-start gap-3 py-2">
        <input
          type="checkbox"
          checked={hasConsent}
          disabled={isPending}
          onChange={(event) => setHasConsent(event.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-invits-cokelat"
        />
        Saya berhak memakai lagu ini, dan bertanggung jawab atas hak ciptanya.
      </label>
      <FilePicker
        label={hasCustomMusic ? "Ganti Lagu" : "Pilih Lagu"}
        accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a"
        disabled={isPending || !hasConsent}
        onPick={upload}
      />
      <p role="status" className="mt-2 text-sm empty:hidden">
        {message}
      </p>
      <p role="alert" className={`${errorClass} mt-3 text-sm`}>
        {error}
      </p>
    </section>
  );
}
