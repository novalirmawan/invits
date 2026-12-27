"use client";

import { useActionState, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  cardClass,
  cardTitleClass,
  errorClass,
  inputClass,
  secondaryButtonClass,
  smallButtonClass,
} from "@/components/form-styles";
import { toTypedSlug } from "@/lib/slug";

type Props = {
  action: (state: SaveState, formData: FormData) => Promise<SaveState>;
  slug: string;
  /** Tamu sedang bisa membukanya */
  isLive: boolean;
};

export function DeleteInvitation({ action, slug, isLive }: Props) {
  const [state, submit, isPending] = useActionState(action, {});
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState("");

  return (
    <section className={`${cardClass} mt-10 max-w-2xl`}>
      <h2 className={cardTitleClass}>Hapus undangan</h2>
      <p className="mt-2">
        Semua isinya ikut terhapus: foto, lagu unggahan, acara, amplop, daftar
        tamu, dan RSVP. Ini tidak bisa dibatalkan.
      </p>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`${smallButtonClass} mt-4 text-red-800`}
        >
          Hapus Undangan…
        </button>
      ) : (
        <form action={submit} className="mt-4">
          <ul className="list-disc space-y-1 pl-5">
            {isLive && (
              <li>
                Undangan ini sedang terbit. Link yang sudah dikirim ke tamu akan
                berhenti berfungsi, dan sisa masa aktifnya hangus.
              </li>
            )}
            <li>Jatah uji coba gratis tidak kembali.</li>
          </ul>
          <label htmlFor="hapus-slug" className="mt-4 block font-medium">
            Ketik <strong className="wrap-anywhere">{slug}</strong> untuk
            melanjutkan
          </label>
          <input
            id="hapus-slug"
            name="slug"
            required
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            className={inputClass}
          />
          <p role="alert" className={`${errorClass} mt-3`}>
            {state.error}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="submit"
              disabled={isPending || toTypedSlug(typed) !== slug}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-red-800 px-6 font-medium text-white transition-colors hover:bg-red-900 disabled:opacity-50 motion-reduce:transition-none"
            >
              {isPending ? "Menghapus…" : "Hapus Selamanya"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setIsOpen(false);
                setTyped("");
              }}
              className={secondaryButtonClass}
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
