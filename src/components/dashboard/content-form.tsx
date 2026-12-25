"use client";

import { startTransition, useActionState, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { textLinkClass } from "@/components/form-styles";
import {
  contentLimits,
  type InvitationContent,
  type PersonContent,
  type StoryContent,
} from "@/lib/invitation-content";
import { SaveBar } from "./save-bar";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, content: InvitationContent) => Promise<SaveState>;
  content: InvitationContent;
  /** Langkah berikutnya */
  next: { href: string; label: string };
};

/** Kunci hanya untuk React, supaya isian tidak tertukar saat urutan berubah. */
type KeyedStory = StoryContent & { key: string };

export function ContentForm({ action, content, next }: Props) {
  const [state, submit, isPending] = useActionState(action, {});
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
      className="mt-8 max-w-lg space-y-12"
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

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Kata pembuka dan penutup</h2>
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

      <section>
        <h2 className="text-lg font-semibold">Kisah cinta</h2>
        <p className="mt-1 text-stone-600">
          Tidak wajib. Kalau kosong, bagian ini tidak tampil di undangan.
        </p>
        <ol className="divide-y divide-stone-300">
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
              <div className="flex gap-6">
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => moveStoryUp(index)}
                    className={textLinkClass}
                  >
                    Naikkan<span className="sr-only"> cerita {index + 1}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    changeStories(stories.filter(({ key }) => key !== story.key))
                  }
                  className={`${textLinkClass} text-red-800`}
                >
                  Hapus<span className="sr-only"> cerita {index + 1}</span>
                </button>
              </div>
            </li>
          ))}
        </ol>
        {stories.length < contentLimits.storyCount ? (
          <button
            type="button"
            onClick={() =>
              changeStories([
                ...stories,
                { key: crypto.randomUUID(), title: "", date: "", text: "" },
              ])
            }
            className="mt-3 min-h-12 w-full rounded-lg border border-minimalis-sage px-5 font-semibold text-minimalis-sage sm:w-auto"
          >
            Tambah Cerita
          </button>
        ) : (
          <p className="mt-3 text-stone-600">
            Paling banyak {contentLimits.storyCount} cerita.
          </p>
        )}
      </section>

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label="Simpan Perubahan"
        next={next}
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
  return (
    <fieldset className="space-y-5">
      <legend className="text-lg font-semibold">{heading}</legend>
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
