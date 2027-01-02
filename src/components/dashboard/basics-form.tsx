"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  cardClass,
  cardTitleClass,
  inputClass,
  textLinkClass,
} from "@/components/form-styles";
import type {
  InvitationSummary,
  MusicOption,
  ThemeOption,
} from "@/lib/invitations";
import type { BasicsValues } from "@/lib/basics-input";
import { contentLimits, type WordsContent } from "@/lib/invitation-content";
import { CUSTOM_MUSIC_ID } from "@/lib/custom-music";
import { forgetForm, rememberTyped, useThemePick } from "@/lib/form-memory";
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, toSlug } from "@/lib/slug";
import type { Music } from "@/types/invitation";
import { MusicPreview } from "./music-preview";
import { MusicStart } from "./music-start";
import { MusicUpload } from "./music-upload";
import type { StepFlow } from "@/lib/edit-steps";
import { useSaveAction } from "./use-save-action";
import { SaveBar } from "./save-bar";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, formData: FormData) => Promise<SaveState>;
  themes: ThemeOption[];
  music: MusicOption[];
  /** Kosong berarti undangan baru */
  invitation?: InvitationSummary;
  /** Isian undangan baru yang pernah ditulis tetapi belum tersimpan */
  draft?: BasicsValues;
  /** Tema yang dipilih sebelum formulir ini dibuka */
  initialThemeId?: string;
  /** Tulisan tombol untuk undangan baru */
  createLabel?: string;
  /** Lagu unggahan sendiri yang sedang dipakai */
  customMusic?: Music;
  /** Detik mulai lagu yang tersimpan */
  musicStart?: number;
  /** Kata pembuka dan penutup. Kosong untuk undangan baru */
  words?: WordsContent;
  /** Langkah sebelum dan sesudahnya. Kosong untuk undangan baru */
  flow?: StepFlow;
  /** Isi demo tema: nama, alamat, dan temanya tetap */
  isDemo?: boolean;
};

/** Tema yang gambar sampulnya ada di public/landing */
const themeCovers = new Set([
  "minimalis-elegan",
  "modern-mewah",
  "floral-garden",
  "tradisional-sunda",
  "the-burgundy-heirloom",
  "the-golden-reel",
]);

export function BasicsForm({
  action,
  themes,
  music,
  invitation,
  draft,
  initialThemeId,
  createLabel = "Buat Undangan",
  customMusic,
  musicStart = 0,
  words,
  flow,
  isDemo = false,
}: Props) {
  const [state, formAction, isPending] = useSaveAction(action, flow);
  const [isDirty, setIsDirty] = useState(false);
  const [title, setTitle] = useState(invitation?.title ?? draft?.title ?? "");
  const [slug, setSlug] = useState(invitation?.slug ?? draft?.slug ?? "");
  // Alamat mengikuti nama, sampai pengguna mengubahnya sendiri.
  const [isSlugCustom, setIsSlugCustom] = useState(
    Boolean(invitation) || (draft && draft.slug !== toSlug(draft.title)),
  );
  // Tema atau musik pilihan ini bisa saja sudah disembunyikan admin.
  const chosenTheme = [initialThemeId, draft?.theme_id].find((chosen) =>
    themes.some(({ id }) => id === chosen),
  );
  const [themeId, setThemeId] = useState(
    invitation?.themeId ?? chosenTheme ?? themes[0]?.id ?? "",
  );
  const [musicId, setMusicId] = useState(() => {
    if (customMusic) return CUSTOM_MUSIC_ID;
    if (draft) {
      return music.find(({ id }) => id === draft.music_id)?.id ?? "";
    }
    return invitation ? (invitation.musicId ?? "") : (music[0]?.id ?? "");
  });
  const [openingText, setOpeningText] = useState(words?.openingText ?? "");
  const [closingText, setClosingText] = useState(words?.closingText ?? "");
  // Formulir yang pernah dibuka disimpan browser. Tema yang baru dipilih dari
  // halaman lain tetap harus berlaku, tanpa menghapus isian yang ada.
  const pick = useThemePick();

  const [usedPick, setUsedPick] = useState<typeof pick>(null);
  if (!invitation && pick !== usedPick) {
    setUsedPick(pick);
    if (pick && themes.some(({ id }) => id === pick.themeId)) {
      setThemeId(pick.themeId);
    }
    if (pick?.typed) {
      setTitle(pick.typed.title);
      setSlug(pick.typed.slug);
      setIsSlugCustom(pick.typed.isSlugCustom);
      setMusicId(pick.typed.musicId);
    }
  }
  const shouldRemember = !invitation && (isDirty || Boolean(state.error));
  useEffect(() => {
    if (shouldRemember) {
      rememberTyped({
        title,
        slug,
        isSlugCustom: Boolean(isSlugCustom),
        musicId,
      });
    }
  }, [shouldRemember, title, slug, isSlugCustom, musicId]);

  const track =
    musicId === CUSTOM_MUSIC_ID
      ? customMusic
      : music.find(({ id }) => id === musicId);
  // Titik mulai yang tersimpan hanya cocok untuk lagu yang tersimpan juga.
  const savedMusicId = customMusic ? CUSTOM_MUSIC_ID : invitation?.musicId;
  const isLinkShared =
    invitation && invitation.status !== "draft" && slug !== invitation.slug;

  return (
    <form
      action={formAction}
      onChange={() => setIsDirty(true)}
      onSubmit={(event) => {
        // Dikirim sendiri, karena React mengosongkan formulir setelah "action"
        // selesai, termasuk pilihan tema dan musik.
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setIsDirty(false);
        if (!invitation) forgetForm();
        startTransition(() => formAction(formData));
      }}
      className="mt-6 max-w-2xl space-y-5"
    >
      {isDemo ? (
        <>
          <input type="hidden" name="title" value={title} />
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="themeId" value={themeId} />
        </>
      ) : (
        <>
          <div className={`${cardClass} space-y-6`}>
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
              <p
                id="slug-hint"
                className="mt-1.5 text-sm break-words text-invits-redup"
              >
                Link undangan Anda nanti berakhiran{" "}
                <strong className="text-invits-arang">
                  /{toSlug(slug) || "rina-dan-budi"}
                </strong>
              </p>
              {isLinkShared && (
                <p role="status" className="mt-2 text-sm text-red-800">
                  Link lama yang sudah dikirim ke tamu akan berhenti berfungsi.
                </p>
              )}
            </div>
          </div>

          <fieldset className={`${cardClass} min-w-0 [&>legend+*]:clear-both`}>
            <legend className={`${cardTitleClass} float-left mb-4 w-full`}>
              Tema
            </legend>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4">
              {themes.map((theme) => (
                <li key={theme.id}>
                  <label className="block cursor-pointer overflow-hidden rounded-2xl border border-invits-garis bg-invits-gading transition-shadow has-checked:border-invits-cokelat has-checked:ring-2 has-checked:ring-invits-cokelat has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-invits-cokelat">
                    <span className="relative block aspect-3/4 bg-invits-krem">
                      {themeCovers.has(theme.id) && (
                        <Image
                          src={`/landing/tema-${theme.id}.webp`}
                          alt=""
                          fill
                          sizes="(min-width: 40rem) 18rem, 45vw"
                          className="object-cover object-top"
                        />
                      )}
                    </span>
                    <span className="flex min-h-14 items-center gap-2.5 px-3 py-2 leading-tight font-medium">
                      <input
                        type="radio"
                        name="themeId"
                        value={theme.id}
                        required
                        checked={theme.id === themeId}
                        onChange={() => setThemeId(theme.id)}
                        className="size-5 shrink-0 accent-invits-cokelat"
                      />
                      {theme.name}
                    </span>
                  </label>
                  <Link
                    href={`/demo/${theme.id}${invitation ? "?dari=edit" : ""}`}
                    className={`${textLinkClass} mt-1 px-1 text-sm`}
                  >
                    Contoh<span className="sr-only"> tema {theme.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-invits-redup">
              Tema bisa diganti kapan saja tanpa menghapus isian Anda.
            </p>
          </fieldset>
        </>
      )}

      <div className={cardClass}>
        <label htmlFor="musicId" className={cardTitleClass}>
          Musik
        </label>
        <select
          id="musicId"
          name="musicId"
          value={musicId}
          onChange={(event) => setMusicId(event.target.value)}
          className={inputClass}
        >
          <option value="">
            {isDemo ? "Ikut musik demo bersama" : "Tanpa musik"}
          </option>
          {customMusic && (
            <option value={CUSTOM_MUSIC_ID}>
              Lagu Anda: {customMusic.title}
            </option>
          )}
          {music.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        {track &&
          (invitation ? (
            <MusicStart
              key={track.url}
              music={{
                title: track.title,
                url: track.url,
                startAt: musicId === savedMusicId ? musicStart : 0,
              }}
              onPick={() => setIsDirty(true)}
            />
          ) : (
            <MusicPreview key={track.url} title={track.title} url={track.url} />
          ))}
        {customMusic && musicId !== CUSTOM_MUSIC_ID && (
          <p role="status" className="mt-2 text-sm text-red-800">
            Lagu unggahan Anda akan dihapus saat perubahan ini disimpan.
          </p>
        )}
        {invitation ? (
          <MusicUpload
            invitationId={invitation.id}
            hasCustomMusic={Boolean(customMusic)}
            onUploaded={() => setMusicId(CUSTOM_MUSIC_ID)}
          />
        ) : (
          <p className="mt-1.5 text-sm text-invits-redup">
            Setelah undangan dibuat, Anda bisa mengunggah lagu sendiri dan
            memilih lagunya mulai dari bagian mana.
          </p>
        )}
      </div>

      {words && (
        <section className={`${cardClass} space-y-5`}>
          <h2 className={cardTitleClass}>Kata pembuka dan penutup</h2>
          <TextField
            label="Kata pembuka"
            name="openingText"
            isMultiline
            maxLength={contentLimits.paragraph}
            value={openingText}
            onChange={setOpeningText}
          />
          <TextField
            label="Kata penutup"
            name="closingText"
            isMultiline
            maxLength={contentLimits.paragraph}
            value={closingText}
            onChange={setClosingText}
          />
        </section>
      )}

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label={invitation ? "Simpan Perubahan" : createLabel}
        flow={flow}
      />
    </form>
  );
}
