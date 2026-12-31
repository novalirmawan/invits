"use client";

import { cardClass, cardTitleClass } from "@/components/form-styles";
import { startTransition, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { uploadStoryPhoto } from "@/app/dashboard/invitations/photo-actions";
import {
  contentLimits,
  findContentError,
  type InvitationContent,
  type PersonContent,
  type StoryContent,
} from "@/lib/invitation-content";
import { AddButton } from "./add-button";
import { ItemButtons } from "./item-buttons";
import type { StepFlow } from "@/lib/edit-steps";
import { useSaveAction } from "./use-save-action";
import { SaveBar } from "./save-bar";
import { type NewPhoto, StoryPhotoField } from "./story-photo-field";
import { TextField } from "./text-field";
import { sendPhoto } from "./upload-photo";

type Props = {
  invitationId: string;
  action: (state: SaveState, content: InvitationContent) => Promise<SaveState>;
  content: InvitationContent;
  flow: StepFlow;
};

/** Kunci hanya untuk React, supaya isian tidak tertukar saat urutan berubah. */
type KeyedStory = StoryContent & { key: string; newPhoto?: NewPhoto };

/**
 * Penyimpanan tiap undangan punya batas jumlah file, dan foto lama baru
 * dihapus setelah isian disimpan. Jadi foto baru dikirim bertahap.
 */
const PHOTOS_PER_SAVE = 5;

export function ContentForm({ invitationId, action, content, flow }: Props) {
  const [state, submit, isPending] = useSaveAction(saveWithPhotos, flow);
  const [isDirty, setIsDirty] = useState(false);
  const [draft, setDraft] = useState(content);
  const [stories, setStories] = useState<KeyedStory[]>(() =>
    content.loveStory.map((story, index) => ({ ...story, key: `${index}` })),
  );

  async function saveWithPhotos(
    previous: SaveState,
    input: Omit<InvitationContent, "loveStory"> & { loveStory: KeyedStory[] },
  ): Promise<SaveState> {
    // Diperiksa sebelum mengunggah, supaya tidak ada foto yang terbuang.
    const untitled = input.loveStory.findIndex(
      ({ title, newPhoto }) => newPhoto && !title.trim(),
    );
    const error =
      untitled === -1
        ? findContentError(input)
        : `Isi judul untuk cerita ke-${untitled + 1}.`;
    if (error) return { error };

    const loveStory = [...input.loveStory];
    let result: SaveState;
    do {
      let sent = 0;
      for (const [index, story] of loveStory.entries()) {
        const { key, newPhoto } = story;
        if (!newPhoto || sent === PHOTOS_PER_SAVE) continue;
        const upload = await sendPhoto(newPhoto.file, (formData) =>
          uploadStoryPhoto(invitationId, formData),
        );
        if (upload.error !== undefined) return { error: upload.error };
        sent += 1;
        loveStory[index] = {
          ...story,
          photo: upload.path,
          newPhoto: undefined,
        };
        // Kalau simpan gagal, foto yang sudah terkirim tidak dikirim ulang.
        setStories((current) =>
          current.map((item) =>
            item.key === key && item.newPhoto === newPhoto
              ? { ...item, photo: upload.path, newPhoto: undefined }
              : item,
          ),
        );
      }
      result = await action(previous, {
        ...input,
        loveStory: loveStory.map(({ title, date, text, photo }) => ({
          title,
          date,
          text,
          photo,
        })),
      });
    } while (result.isSaved && loveStory.some(({ newPhoto }) => newPhoto));
    return result;
  }

  function change(values: Partial<InvitationContent>) {
    setDraft((current) => ({ ...current, ...values }));
    setIsDirty(true);
  }

  function changeStories(changed: KeyedStory[]) {
    setStories(changed);
    setIsDirty(true);
  }

  function changeStory(key: string, values: Partial<KeyedStory>) {
    // Dari isi terbaru, karena foto selesai disiapkan beberapa saat kemudian.
    setStories((current) =>
      current.map((story) =>
        story.key === key ? { ...story, ...values } : story,
      ),
    );
    setIsDirty(true);
  }

  function moveStoryUp(index: number) {
    const moved = [...stories];
    [moved[index - 1], moved[index]] = [moved[index], moved[index - 1]];
    changeStories(moved);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setIsDirty(false);
        startTransition(() => submit({ ...draft, loveStory: stories }));
      }}
      className="mt-6 max-w-2xl space-y-5"
    >
      <PersonFields
        heading="Mempelai wanita"
        examples={["Anindya Larasati", "Anindya", "Putri pertama dari"]}
        person={draft.bride}
        onChange={(bride) => change({ bride })}
      />
      <PersonFields
        heading="Mempelai pria"
        examples={["Raka Pradipta", "Raka", "Putra kedua dari"]}
        person={draft.groom}
        onChange={(groom) => change({ groom })}
      />

      <section className={`${cardClass} space-y-5`}>
        <h2 className={cardTitleClass}>Kata pembuka dan penutup</h2>
        <TextField
          label="Kata pembuka"
          isMultiline
          maxLength={contentLimits.paragraph}
          value={draft.openingText}
          onChange={(openingText) => change({ openingText })}
        />
        <TextField
          label="Kata penutup"
          isMultiline
          maxLength={contentLimits.paragraph}
          value={draft.closingText}
          onChange={(closingText) => change({ closingText })}
        />
      </section>

      <section className={cardClass}>
        <h2 className={cardTitleClass}>Kisah cinta</h2>
        <p className="mt-1 text-invits-redup">
          Tidak wajib. Kalau kosong, bagian ini tidak tampil di undangan.
        </p>
        <ol className="mb-5 divide-y divide-invits-garis">
          {stories.map((story, index) => (
            <li key={story.key} className="space-y-5 py-6">
              <h3 className="font-semibold">Cerita {index + 1}</h3>
              <StoryPhotoField
                storyName={`cerita ${index + 1}`}
                savedPath={story.photo}
                newPhoto={story.newPhoto}
                onPick={(newPhoto) => changeStory(story.key, { newPhoto })}
                onRemove={() =>
                  changeStory(story.key, { photo: "", newPhoto: undefined })
                }
              />
              <TextField
                label="Judul"
                placeholder="Pertama bertemu"
                maxLength={contentLimits.storyTitle}
                value={story.title}
                onChange={(title) => changeStory(story.key, { title })}
              />
              <TextField
                label="Waktu (tidak wajib)"
                placeholder="Maret 2023"
                maxLength={contentLimits.storyDate}
                value={story.date}
                onChange={(date) => changeStory(story.key, { date })}
              />
              <TextField
                label="Cerita"
                isMultiline
                maxLength={contentLimits.storyText}
                value={story.text}
                onChange={(text) => changeStory(story.key, { text })}
              />
              <ItemButtons
                itemName={`cerita ${index + 1}`}
                onMoveUp={index > 0 ? () => moveStoryUp(index) : undefined}
                onRemove={() =>
                  changeStories(stories.filter(({ key }) => key !== story.key))
                }
              />
            </li>
          ))}
        </ol>
        {stories.length < contentLimits.storyCount ? (
          <AddButton
            onClick={() =>
              changeStories([
                ...stories,
                {
                  key: crypto.randomUUID(),
                  title: "",
                  date: "",
                  text: "",
                  photo: "",
                },
              ])
            }
          >
            Tambah Cerita
          </AddButton>
        ) : (
          <p className="text-invits-redup">
            Paling banyak {contentLimits.storyCount} cerita.
          </p>
        )}
      </section>

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label="Simpan Perubahan"
        flow={flow}
      />
    </form>
  );
}

type PersonFieldsProps = {
  heading: string;
  /** Contoh nama lengkap, panggilan, dan keterangan anak */
  examples: [string, string, string];
  person: PersonContent;
  onChange: (person: PersonContent) => void;
};

function PersonFields({
  heading,
  examples,
  person,
  onChange,
}: PersonFieldsProps) {
  const field = (key: keyof PersonContent) => ({
    value: person[key],
    onChange: (value: string) => onChange({ ...person, [key]: value }),
  });
  // Legend dibuat mengambang supaya tidak menempel di garis tepi kartu.
  return (
    <fieldset
      className={`${cardClass} min-w-0 space-y-5 [&>legend+*]:clear-both`}
    >
      <legend className={`${cardTitleClass} float-left mb-5 w-full`}>
        {heading}
      </legend>
      <TextField
        label="Nama lengkap"
        placeholder={examples[0]}
        maxLength={contentLimits.fullName}
        {...field("fullName")}
      />
      <TextField
        label="Nama panggilan"
        placeholder={examples[1]}
        hint="Tampil besar di sampul undangan."
        maxLength={contentLimits.nickname}
        {...field("nickname")}
      />
      <TextField
        label="Keterangan anak"
        placeholder={examples[2]}
        maxLength={contentLimits.parentsLabel}
        {...field("parentsLabel")}
      />
      <TextField
        label="Nama orang tua"
        placeholder="Bapak … & Ibu …"
        maxLength={contentLimits.parents}
        {...field("parents")}
      />
      <TextField
        label="Instagram (tidak wajib)"
        placeholder="nama.akun"
        isPlain
        maxLength={contentLimits.instagramInput}
        {...field("instagram")}
      />
    </fieldset>
  );
}
