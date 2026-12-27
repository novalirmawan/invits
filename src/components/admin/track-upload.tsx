"use client";

import { useState, useTransition } from "react";
import {
  finishTrackUpload,
  startTrackUpload,
} from "@/app/admin/katalog/actions";
import { errorClass, inputClass, successClass } from "@/components/form-styles";
import { FilePicker } from "@/components/dashboard/file-picker";
import { MAX_MUSIC_TITLE_LENGTH } from "@/lib/custom-music";
import {
  titleFromFile,
  uploadAudio,
  UploadError,
  uploadErrorMessage,
} from "@/lib/upload-audio";

export function TrackUpload() {
  const [title, setTitle] = useState("");
  const [progress, setProgress] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function upload([file]: File[]) {
    setError("");
    setMessage("");
    setProgress("Memeriksa lagu…");
    startTransition(async () => {
      const name = title.trim() || titleFromFile(file);
      try {
        const path = await uploadAudio(file, startTrackUpload, (percent) =>
          setProgress(`Mengunggah… ${percent}%`),
        );
        const result = await finishTrackUpload(path, name);
        if (result.error) throw new UploadError(result.error);
        setTitle("");
        setMessage(`"${name}" ditambahkan, dan sudah bisa dipilih pelanggan.`);
      } catch (reason) {
        setError(uploadErrorMessage(reason));
      }
      setProgress("");
    });
  }

  return (
    <div className="mt-4 rounded-2xl bg-invits-krem p-4 sm:p-5">
      <h3 className="font-semibold">Tambah musik</h3>
      <p className="mt-1 text-sm text-invits-redup">
        File MP3 atau M4A, paling besar 10 MB. Makin kecil, makin cepat dibuka
        tamu. Pakai hanya musik yang boleh Anda bagikan, misalnya yang bebas
        royalti.
      </p>
      <label htmlFor="judul-baru" className="mt-3 block font-medium">
        Judul (tidak wajib)
      </label>
      <input
        id="judul-baru"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={MAX_MUSIC_TITLE_LENGTH}
        placeholder="Kalau kosong, memakai nama file"
        className={`${inputClass} mb-3`}
      />
      <FilePicker
        label="Pilih Lagu"
        accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a"
        disabled={isPending}
        onPick={upload}
      />
      <p role="status" className="mt-2 text-sm empty:hidden">
        {progress}
      </p>
      <p role="status" className={`${successClass} mt-3 text-sm`}>
        {message}
      </p>
      <p role="alert" className={`${errorClass} mt-3 text-sm`}>
        {error}
      </p>
    </div>
  );
}
