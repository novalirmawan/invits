"use client";

import { useState, useTransition } from "react";
import { renameTrack } from "@/app/admin/katalog/actions";
import {
  errorClass,
  inputClass,
  smallButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { MAX_MUSIC_TITLE_LENGTH } from "@/lib/custom-music";

type Props = { id: string; title: string };

export function RenameTrack({ id, title }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`${textLinkClass} mt-1 text-sm`}
      >
        Ubah judul<span className="sr-only"> {title}</span>
      </button>
    );
  }
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        const input = String(new FormData(event.currentTarget).get("title"));
        startTransition(async () => {
          const result = await renameTrack(id, input);
          setError(result.error ?? "");
          if (!result.error) setIsOpen(false);
        });
      }}
    >
      <label htmlFor={`judul-${id}`} className="font-medium">
        Judul musik
      </label>
      <input
        id={`judul-${id}`}
        name="title"
        required
        autoFocus
        maxLength={MAX_MUSIC_TITLE_LENGTH}
        defaultValue={title}
        className={inputClass}
      />
      <p role="alert" className={`${errorClass} mt-2 text-sm`}>
        {error}
      </p>
      <div className="mt-2.5 flex gap-2">
        <button type="submit" disabled={isPending} className={smallButtonClass}>
          {isPending ? "Menyimpan…" : "Simpan judul"}
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className={smallButtonClass}
        >
          Batal
        </button>
      </div>
    </form>
  );
}
