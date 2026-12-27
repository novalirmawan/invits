"use client";

import {
  cardClass,
  cardTitleClass,
  errorClass,
  smallButtonClass,
} from "@/components/form-styles";
import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import {
  removePhoto,
  uploadPhoto,
} from "@/app/dashboard/invitations/photo-actions";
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
    <section className={`${cardClass} flex gap-4 sm:gap-6`}>
      {url ? (
        <Image
          src={url}
          alt={label}
          width={112}
          height={140}
          className="aspect-4/5 w-28 shrink-0 self-start rounded-2xl bg-invits-krem object-cover"
        />
      ) : (
        <div className="flex aspect-4/5 w-28 shrink-0 flex-col items-center justify-center gap-2 self-start rounded-2xl border-2 border-dashed border-invits-garis bg-invits-gading text-sm text-invits-redup">
          <ImagePlus aria-hidden className="size-7" />
          Belum ada
        </div>
      )}
      <div className="min-w-0">
        <h2 className={cardTitleClass}>{label}</h2>
        {hint && <p className="mt-1 text-sm text-invits-redup">{hint}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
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
              className={`${smallButtonClass} text-red-800`}
            >
              <Trash2 aria-hidden className="size-4" />
              <span>
                Hapus<span className="sr-only"> {label.toLowerCase()}</span>
              </span>
            </button>
          )}
        </div>
        <p role="status" className="mt-2 text-sm empty:hidden">
          {message}
        </p>
        <p role="alert" className={`${errorClass} mt-3 text-sm`}>
          {error}
        </p>
      </div>
    </section>
  );
}
