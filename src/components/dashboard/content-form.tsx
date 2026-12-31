"use client";

import { cardClass, cardTitleClass } from "@/components/form-styles";
import { startTransition, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  contentLimits,
  type InvitationContent,
  type PersonContent,
  type StoryContent,
} from "@/lib/invitation-content";
import { AddButton } from "./add-button";
import { ItemButtons } from "./item-buttons";
import type { StepFlow } from "@/lib/edit-steps";
import { useSaveAction } from "./use-save-action";
import { SaveBar } from "./save-bar";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, content: InvitationContent) => Promise<SaveState>;
  content: InvitationContent;
  flow: StepFlow;
};

/** Kunci hanya untuk React, supaya isian tidak tertukar saat urutan berubah. */
type KeyedStory = StoryContent & { key: string };

export function ContentForm({ action, content, flow }: Props) {
  const [state, submit, isPending] = useSaveAction(action, flow);
  const [isDirty, setIsDirty] = useState(false);
  const [draft, setDraft] = useState(content);
  const [stories, setStories] = useState<KeyedStory[]>(() =>
    content.loveStory.map((story, index) => ({ ...story, key: `${index}` })),
  );

  function change(values: Partial<InvitationContent>) {
    setDraft((current) => ({ ...current, ...values }));
    setIsDirty(true);
  }

  function changeStories(changed: KeyedStory[]) {
    setStories(changed);
    setIsDirty(true);
  }

  function changeStory(key: string, values: Partial<StoryContent>) {
    changeStories(
      stories.map((story) =>
        story.key === key ? { ...story, ...values } : story,
      ),
    );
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
        const loveStory = stories.map(({ title, date, text }) => ({
          title,
          date,
          text,
        }));
        startTransition(() => submit({ ...draft, loveStory }));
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
                { key: crypto.randomUUID(), title: "", date: "", text: "" },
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
