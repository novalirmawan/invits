"use client";

import {
  cardClass,
  cardTitleClass,
  errorClass,
} from "@/components/form-styles";
import Image from "next/image";
import { startTransition, useState, useTransition } from "react";
import {
  addGalleryPhoto,
  removeGalleryPhoto,
  updateGallery,
} from "@/app/dashboard/invitations/photo-actions";
import {
  type GalleryPhoto,
  MAX_CAPTION_LENGTH,
  MAX_GALLERY_PHOTOS,
  photoUrl,
} from "@/lib/photos";
import { FilePicker } from "./file-picker";
import { ItemButtons } from "./item-buttons";
import type { StepFlow } from "@/lib/edit-steps";
import { useSaveAction } from "./use-save-action";
import { SaveBar } from "./save-bar";
import { TextField } from "./text-field";
import { photoAccept, uploadCompressed } from "./upload-photo";

type Props = {
  invitationId: string;
  savedPhotos: GalleryPhoto[];
  flow: StepFlow;
};

export function GalleryForm({ invitationId, savedPhotos, flow }: Props) {
  const [photos, setPhotos] = useState(savedPhotos);
  const [isDirty, setIsDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isBusy, startBusy] = useTransition();
  const [state, submit, isSaving] = useSaveAction(
    updateGallery.bind(null, invitationId),
    flow,
  );
  const space = MAX_GALLERY_PHOTOS - photos.length;

  function change(changed: GalleryPhoto[]) {
    setPhotos(changed);
    setIsDirty(true);
  }

  function moveUp(index: number) {
    const changed = [...photos];
    changed.splice(index - 1, 0, ...changed.splice(index, 1));
    change(changed);
  }

  function upload(picked: File[]) {
    const files = picked.slice(0, space);
    setError("");
    setMessage(`Mengunggah foto 1 dari ${files.length}…`);
    startBusy(async () => {
      const errors: string[] = [];
      let count = 0;
      // Satu per satu, supaya memori HP tidak penuh.
      for (const [index, file] of files.entries()) {
        setMessage(`Mengunggah foto ${index + 1} dari ${files.length}…`);
        const result = await uploadCompressed(file, (formData) =>
          addGalleryPhoto(invitationId, formData),
        );
        if ("photo" in result) {
          count += 1;
          setPhotos((current) => [...current, result.photo]);
        } else {
          errors.push(`${file.name}: ${result.error}`);
        }
      }
      if (picked.length > files.length) {
        errors.push(
          `${picked.length - files.length} foto dilewati, karena galeri paling banyak ${MAX_GALLERY_PHOTOS} foto.`,
        );
      }
      setMessage(count > 0 ? `${count} foto tersimpan.` : "");
      setError(errors.join("\n"));
    });
  }

  function remove(photo: GalleryPhoto, index: number) {
    if (!confirm(`Hapus foto ${index + 1} dari galeri?`)) return;
    setError("");
    setMessage("Menghapus…");
    startBusy(async () => {
      const result = await removeGalleryPhoto(invitationId, photo.id).catch(
        () => ({
          error: "Foto gagal dihapus. Periksa internet Anda, lalu coba lagi.",
        }),
      );
      if (!result.error) {
        setPhotos((current) => current.filter(({ id }) => id !== photo.id));
      }
      setError(result.error ?? "");
      setMessage(result.error ? "" : "Foto dihapus.");
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setIsDirty(false);
        startTransition(() =>
          submit(photos.map(({ id, caption }) => ({ id, caption }))),
        );
      }}
      className="space-y-5"
    >
      <section className={`${cardClass} space-y-6`}>
        <div>
          <h2 className={cardTitleClass}>Galeri</h2>
          <p className="mt-1 text-sm text-invits-redup">
            {photos.length} dari {MAX_GALLERY_PHOTOS} foto. Anda bisa memilih
            beberapa foto sekaligus.
          </p>
        </div>
        {photos.length > 0 && (
          <ol className="space-y-6">
            {photos.map((photo, index) => (
              <li key={photo.id} className="flex gap-4">
                <Image
                  src={photoUrl(photo.path) ?? ""}
                  alt={`Foto galeri ${index + 1}`}
                  width={96}
                  height={120}
                  className="aspect-4/5 w-24 shrink-0 self-start rounded-2xl bg-invits-krem object-cover"
                />
                <div className="min-w-0 flex-1 space-y-3">
                  <TextField
                    label={`Keterangan foto ${index + 1}`}
                    placeholder="Boleh dikosongkan"
                    maxLength={MAX_CAPTION_LENGTH}
                    value={photo.caption}
                    onChange={(caption) =>
                      change(
                        photos.map((item) =>
                          item.id === photo.id ? { ...item, caption } : item,
                        ),
                      )
                    }
                  />
                  <ItemButtons
                    itemName={`foto ${index + 1}`}
                    onMoveUp={index > 0 ? () => moveUp(index) : undefined}
                    onRemove={() => remove(photo, index)}
                    disabled={isBusy}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
        <div>
          {space > 0 && (
            <FilePicker
              label="Tambah Foto Galeri"
              accept={photoAccept}
              isMultiple
              disabled={isBusy}
              onPick={upload}
            />
          )}
          <p role="status" className="mt-2 text-sm empty:hidden">
            {message}
          </p>
          <p
            role="alert"
            className={`${errorClass} mt-3 text-sm whitespace-pre-line`}
          >
            {error}
          </p>
        </div>
      </section>
      {(photos.length > 0 || flow.isGuided) && (
        <SaveBar
          state={state}
          isPending={isSaving}
          isDirty={isDirty}
          label="Simpan Urutan & Keterangan"
          flow={flow}
        />
      )}
    </form>
  );
}
