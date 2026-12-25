"use client";

import { startTransition, useActionState, useState } from "react";
import type { BasicsState } from "@/app/dashboard/invitations/actions";
import { inputClass, primaryButtonClass } from "@/components/form-styles";
import type {
  InvitationSummary,
  MusicOption,
  ThemeOption,
} from "@/lib/invitations";
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, toSlug } from "@/lib/slug";
import { MusicPreview } from "./music-preview";

type Props = {
  action: (state: BasicsState, formData: FormData) => Promise<BasicsState>;
  themes: ThemeOption[];
  music: MusicOption[];
  /** Kosong berarti undangan baru */
  invitation?: InvitationSummary;
};

export function BasicsForm({ action, themes, music, invitation }: Props) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [title, setTitle] = useState(invitation?.title ?? "");
  const [slug, setSlug] = useState(invitation?.slug ?? "");
  // Alamat mengikuti nama, sampai pengguna mengubahnya sendiri.
  const [isSlugCustom, setIsSlugCustom] = useState(Boolean(invitation));
  const [themeId, setThemeId] = useState(
    invitation?.themeId ?? themes[0]?.id ?? "",
  );
  const [musicId, setMusicId] = useState(
    invitation ? (invitation.musicId ?? "") : (music[0]?.id ?? ""),
  );
  const track = music.find(({ id }) => id === musicId);
  const isLinkShared =
    invitation && invitation.status !== "draft" && slug !== invitation.slug;

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        // Dikirim sendiri, karena React mengosongkan formulir setelah "action"
        // selesai, termasuk pilihan tema dan musik.
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="mt-8 max-w-lg space-y-7"
    >
      <div>
        <label htmlFor="title" className="font-medium">
          Nama undangan
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={150}
          placeholder="Rina & Budi"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (!isSlugCustom) setSlug(toSlug(event.target.value));
          }}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="slug" className="font-medium">
          Alamat link
        </label>
        <input
          id="slug"
          name="slug"
          required
          minLength={SLUG_MIN_LENGTH}
          maxLength={SLUG_MAX_LENGTH}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="rina-dan-budi"
          aria-describedby="slug-hint"
          value={slug}
          onChange={(event) => {
            setIsSlugCustom(event.target.value !== "");
            setSlug(event.target.value);
          }}
          onBlur={() => setSlug(toSlug(slug))}
          className={inputClass}
        />
        <p id="slug-hint" className="mt-1.5 text-sm break-words text-stone-600">
          Link undangan Anda nanti berakhiran{" "}
          <strong className="text-minimalis-arang">
            /{toSlug(slug) || "rina-dan-budi"}
          </strong>
        </p>
        {isLinkShared && (
          <p role="status" className="mt-2 text-sm text-red-800">
            Link lama yang sudah dikirim ke tamu akan berhenti berfungsi.
          </p>
        )}
      </div>

      <fieldset>
        <legend className="font-medium">Tema</legend>
        <ul className="mt-1.5 divide-y divide-stone-300 rounded-lg border border-stone-400 bg-white">
          {themes.map((theme) => (
            <li key={theme.id} className="flex items-center gap-3 pr-3.5">
              <label className="flex min-h-13 flex-1 items-center gap-3 pl-3.5">
                <input
                  type="radio"
                  name="themeId"
                  value={theme.id}
                  required
                  checked={theme.id === themeId}
                  onChange={() => setThemeId(theme.id)}
                  className="size-5 accent-minimalis-sage"
                />
                {theme.name}
              </label>
              <a
                href={`/demo/${theme.id}`}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                Contoh<span className="sr-only"> tema {theme.name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-1.5 text-sm text-stone-600">
          Tema bisa diganti kapan saja tanpa menghapus isian Anda.
        </p>
      </fieldset>

      <div>
        <label htmlFor="musicId" className="font-medium">
          Musik
        </label>
        <select
          id="musicId"
          name="musicId"
          value={musicId}
          onChange={(event) => setMusicId(event.target.value)}
          className={inputClass}
        >
          <option value="">Tanpa musik</option>
          {music.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        {track && (
          <MusicPreview key={track.id} title={track.title} url={track.url} />
        )}
      </div>

      <div>
        <p role="alert" className="mb-3 text-red-800 empty:hidden">
          {state.error}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className={`${primaryButtonClass} w-full sm:w-auto`}
        >
          {isPending
            ? "Menyimpan…"
            : invitation
              ? "Simpan Perubahan"
              : "Buat Undangan"}
        </button>
        <p role="status" className="mt-3 empty:hidden">
          {state.isSaved && !isPending && "Perubahan tersimpan."}
        </p>
      </div>
    </form>
  );
}
