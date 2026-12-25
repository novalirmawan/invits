"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import {
  removePhoto,
  uploadPhoto,
} from "@/app/dashboard/invitations/photo-actions";
import { textLinkClass } from "@/components/form-styles";
import { type PhotoSlot, photoUrl } from "@/lib/photos";
import { FilePicker } from "./file-picker";
import { photoAccept, uploadCompressed } from "./upload-photo";

type Props = {
  invitationId: string;
  slot: PhotoSlot;
  label: string;
  hint?: string;
  savedPath: string | null;
};

export function PhotoField({
  invitationId,
  slot,
  label,
  hint,
  savedPath,
}: Props) {
  const [path, setPath] = useState(savedPath);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const url = photoUrl(path);

  function upload([file]: File[]) {
    setError("");
    setMessage("Mengunggah…");
    startTransition(async () => {
      const result = await uploadCompressed(file, (formData) =>
        uploadPhoto(invitationId, slot, formData),
      );
      if ("path" in result) setPath(result.path);
      setError(result.error ?? "");
      setMessage(result.error ? "" : "Foto tersimpan.");
    });
  }

  function remove() {
    if (!confirm(`Hapus ${label.toLowerCase()}?`)) return;
    setError("");
    setMessage("Menghapus…");
    startTransition(async () => {
      const result = await removePhoto(invitationId, slot).catch(() => ({
        error: "Foto gagal dihapus. Periksa internet Anda, lalu coba lagi.",
      }));
      if (!result.error) setPath(null);
      setError(result.error ?? "");
      setMessage(result.error ? "" : "Foto dihapus.");
    });
  }

  return (
    <section className="flex gap-5 py-7">
      {url ? (
        <Image
          src={url}
          alt={label}
          width={112}
          height={140}
          className="aspect-4/5 w-28 shrink-0 self-start rounded-lg bg-minimalis-kabut object-cover"
        />
      ) : (
        <div className="flex aspect-4/5 w-28 shrink-0 items-center justify-center self-start rounded-lg bg-minimalis-kabut text-sm text-stone-600">
          Belum ada
        </div>
      )}
      <div className="min-w-0">
        <h2 className="font-semibold">{label}</h2>
        {hint && <p className="mt-1 text-sm text-stone-600">{hint}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <FilePicker
            label={path ? "Ganti Foto" : "Pilih Foto"}
            accept={photoAccept}
            disabled={isPending}
            onPick={upload}
          />
          {path && (
            <button
              type="button"
              onClick={remove}
              disabled={isPending}
              className={`${textLinkClass} text-red-800`}
            >
              Hapus<span className="sr-only"> {label.toLowerCase()}</span>
            </button>
          )}
        </div>
        <p role="status" className="mt-2 text-sm empty:hidden">
          {message}
        </p>
        <p role="alert" className="mt-2 text-sm text-red-800 empty:hidden">
          {error}
        </p>
      </div>
    </section>
  );
}
