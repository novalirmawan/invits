"use client";

import { errorClass } from "@/components/form-styles";
import { useState, useTransition } from "react";
import {
  finishMusicUpload,
  startMusicUpload,
} from "@/app/dashboard/invitations/music-actions";
import {
  audioContentTypes,
  detectAudioFormat,
  MAX_MUSIC_BYTES,
} from "@/lib/custom-music";
import { FilePicker } from "./file-picker";

type Props = {
  invitationId: string;
  hasCustomMusic: boolean;
  onUploaded: () => void;
};

/** Kesalahan yang pesannya boleh dibaca pelanggan. */
class UploadError extends Error {}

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
        await uploadMusic(invitationId, file, hasConsent, (percent) =>
          setMessage(`Mengunggah… ${percent}%`),
        );
        setMessage("Lagu tersimpan dan langsung dipakai.");
        // Lagu berikutnya butuh pernyataan baru.
        setHasConsent(false);
        onUploaded();
      } catch (reason) {
        setMessage("");
        setError(
          reason instanceof UploadError
            ? reason.message
            : "Lagu gagal diunggah. Periksa internet Anda, lalu coba lagi.",
        );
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

async function uploadMusic(
  invitationId: string,
  file: File,
  hasConsent: boolean,
  onProgress: (percent: number) => void,
) {
  if (file.size > MAX_MUSIC_BYTES) {
    throw new UploadError("Lagu ini lebih besar dari 10 MB. Pilih file lain.");
  }
  const start = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const format = detectAudioFormat(start);
  if (!format) throw new UploadError("Pilih lagu berformat MP3 atau M4A.");
  if (!(await isPlayable(file))) {
    throw new UploadError("Lagu ini tidak bisa diputar. Pilih file lain.");
  }

  const permit = await startMusicUpload(invitationId, format);
  if (permit.error !== undefined) throw new UploadError(permit.error);
  await send(permit.url, file, audioContentTypes[format], onProgress);

  const result = await finishMusicUpload(invitationId, {
    path: permit.path,
    title: file.name.replace(/\.[a-z0-9]+$/i, ""),
    hasConsent,
  });
  if (result.error) throw new UploadError(result.error);
}

function isPlayable(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (result: boolean) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(result);
    };
    // Sebagian HP menunda membaca lagu. Itu bukan tanda filenya rusak.
    const timer = setTimeout(() => finish(true), 5000);
    audio.onloadedmetadata = () => finish(true);
    audio.onerror = () => finish(false);
    audio.preload = "metadata";
    audio.src = url;
  });
}

/** Memakai XMLHttpRequest karena fetch tidak memberi tahu kemajuan unggahan. */
function send(
  url: string,
  file: File,
  contentType: string,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("content-type", contentType);
    // Isi file tidak pernah berubah, jadi boleh disimpan browser setahun.
    request.setRequestHeader("cache-control", "max-age=31536000");
    request.upload.onprogress = ({ loaded, total }) =>
      onProgress(Math.round((loaded / total) * 100));
    request.onload = () =>
      request.status < 300
        ? resolve()
        : reject(new Error(`Unggahan ditolak: ${request.status}`));
    request.onerror = () => reject(new Error("Unggahan terputus"));
    // Dibuat dari Blob tanpa jenis, supaya jenis di atas yang dipakai.
    request.send(file.slice());
  });
}
