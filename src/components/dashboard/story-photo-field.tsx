import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import { errorClass, smallButtonClass } from "@/components/form-styles";
import { photoUrl } from "@/lib/photos";
import { FilePicker } from "./file-picker";
import { photoAccept, preparePhoto } from "./upload-photo";

/** Foto yang dipilih, tetapi belum diunggah. */
export type NewPhoto = { file: Blob; previewUrl: string };

type Props = {
  /** Contoh: "cerita 2" */
  storyName: string;
  savedPath: string;
  newPhoto?: NewPhoto;
  onPick: (photo: NewPhoto) => void;
  onRemove: () => void;
};

/** Foto cerita. Baru diunggah saat formulirnya disimpan. */
export function StoryPhotoField({
  storyName,
  savedPath,
  newPhoto,
  onPick,
  onRemove,
}: Props) {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const url = newPhoto?.previewUrl ?? photoUrl(savedPath);

  function pick([file]: File[]) {
    setError("");
    startTransition(async () => {
      const result = await preparePhoto(file);
      if (result.error !== undefined) setError(result.error);
      else {
        onPick({
          file: result.photo,
          previewUrl: URL.createObjectURL(result.photo),
        });
      }
    });
  }

  return (
    <div>
      <p className="font-medium">Foto (tidak wajib)</p>
      <div className="mt-1.5 flex items-center gap-3 sm:gap-4">
        {url ? (
          <Image
            src={url}
            alt={`Foto ${storyName}`}
            width={96}
            height={120}
            unoptimized={Boolean(newPhoto)}
            className="aspect-4/5 w-20 sm:w-24 shrink-0 rounded-2xl bg-invits-krem object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="flex aspect-4/5 w-20 sm:w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-invits-garis bg-invits-gading text-invits-redup"
          >
            <ImagePlus className="size-7" />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <FilePicker
            label={
              isPending ? "Menyiapkan…" : url ? "Ganti Foto" : "Pilih Foto"
            }
            accept={photoAccept}
            disabled={isPending}
            onPick={pick}
          />
          {url && (
            <button
              type="button"
              onClick={onRemove}
              disabled={isPending}
              className={`${smallButtonClass} text-red-800`}
            >
              <Trash2 aria-hidden className="size-4" />
              <span>
                Hapus Foto<span className="sr-only"> {storyName}</span>
              </span>
            </button>
          )}
        </div>
      </div>
      <p role="alert" className={`${errorClass} mt-3 text-sm`}>
        {error}
      </p>
    </div>
  );
}
