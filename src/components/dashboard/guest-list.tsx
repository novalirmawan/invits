"use client";

import { type FormEvent, useState, useTransition } from "react";
import {
  deleteGuest,
  updateGuest,
} from "@/app/dashboard/invitations/guest-actions";
import {
  inputClass,
  primaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { type Guest, MAX_GROUP_LENGTH, MAX_GUESTS } from "@/lib/guest-input";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import { SuggestField } from "./suggest-field";
import { TextField } from "./text-field";

type Props = {
  guests: Guest[];
  groups: string[];
  groupSuggestions: string[];
};

const ALL = "semua";
const NO_GROUP = "tanpa";
const STEP = 50;

export function GuestList({ guests, groups, groupSuggestions }: Props) {
  const [search, setSearch] = useState("");
  // Nama grup diawali "g:", supaya grup bernama "semua" tidak tertukar.
  const [filter, setFilter] = useState(ALL);
  const [limit, setLimit] = useState(STEP);

  if (guests.length === 0) {
    return <p className="mt-10">Belum ada tamu di daftar.</p>;
  }

  // Grup yang tamunya sudah habis tidak ada lagi di pilihan.
  const activeFilter =
    filter.startsWith("g:") && !groups.includes(filter.slice(2)) ? ALL : filter;
  const query = search.trim().toLowerCase();
  const matches = guests.filter(
    ({ name, group }) =>
      name.toLowerCase().includes(query) &&
      (activeFilter === ALL ||
        (activeFilter === NO_GROUP ? !group : `g:${group}` === activeFilter)),
  );

  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold">
        {guests.length} tamu
        <span className="text-base font-normal text-stone-600">
          {" "}
          dari maksimal {MAX_GUESTS.toLocaleString("id-ID")}
        </span>
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="guest-search" className="font-medium">
            Cari nama
          </label>
          <input
            id="guest-search"
            type="search"
            autoComplete="off"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setLimit(STEP);
            }}
            className={inputClass}
          />
        </div>
        {groups.length > 0 && (
          <div>
            <label htmlFor="guest-group" className="font-medium">
              Tampilkan grup
            </label>
            <select
              id="guest-group"
              value={activeFilter}
              onChange={(event) => {
                setFilter(event.target.value);
                setLimit(STEP);
              }}
              className={inputClass}
            >
              <option value={ALL}>Semua grup</option>
              {groups.map((group) => (
                <option key={group} value={`g:${group}`}>
                  {group}
                </option>
              ))}
              <option value={NO_GROUP}>Tanpa grup</option>
            </select>
          </div>
        )}
      </div>

      <p role="status" className="mt-4 text-sm text-stone-600 empty:hidden">
        {matches.length < guests.length &&
          (matches.length > 0
            ? `${matches.length} tamu cocok`
            : "Tidak ada tamu yang cocok.")}
      </p>
      {matches.length > 0 && (
        <ul className="mt-4 divide-y divide-stone-300 border-y border-stone-300">
          {matches.slice(0, limit).map((guest) => (
            <GuestItem
              key={guest.id}
              guest={guest}
              groupSuggestions={groupSuggestions}
            />
          ))}
        </ul>
      )}
      {matches.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + STEP)}
          className={`${textLinkClass} mt-3`}
        >
          Tampilkan {Math.min(STEP, matches.length - limit)} tamu berikutnya
        </button>
      )}
    </section>
  );
}

function GuestItem({
  guest,
  groupSuggestions,
}: {
  guest: Guest;
  groupSuggestions: string[];
}) {
  const [draft, setDraft] = useState<{ name: string; group: string }>();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ error?: string }>) {
    setError("");
    startTransition(async () => {
      const result = await action().catch(() => ({
        error: "Gagal. Periksa internet Anda, lalu coba lagi.",
      }));
      if (result.error) setError(result.error);
      else setDraft(undefined);
    });
  }

  const errorText = (
    <p role="alert" className="text-sm text-red-800 empty:hidden">
      {error}
    </p>
  );

  if (draft) {
    return (
      <li className="py-5">
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            run(() => updateGuest(guest.id, draft.name, draft.group));
          }}
          className="space-y-4"
        >
          <TextField
            label="Nama tamu"
            value={draft.name}
            onChange={(name) => setDraft({ ...draft, name })}
            maxLength={MAX_NAME_LENGTH}
            isRequired
          />
          <SuggestField
            label="Grup"
            value={draft.group}
            onChange={(group) => setDraft({ ...draft, group })}
            suggestions={groupSuggestions}
            maxLength={MAX_GROUP_LENGTH}
            hint="Ketik nama grup sendiri, atau pilih dari saran."
          />
          {errorText}
          <div className="flex flex-wrap items-center gap-x-5">
            <button
              type="submit"
              disabled={isPending}
              className={primaryButtonClass}
            >
              {isPending ? "Menyimpan…" : "Simpan"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(undefined);
                setError("");
              }}
              className={textLinkClass}
            >
              Batal
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="py-2">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium wrap-anywhere">{guest.name}</p>
          <p className="text-sm text-stone-600 wrap-anywhere empty:hidden">
            {guest.group}
          </p>
        </div>
        <div className="flex shrink-0 gap-4">
          <button
            type="button"
            onClick={() => setDraft({ name: guest.name, group: guest.group })}
            className={textLinkClass}
          >
            Ubah<span className="sr-only"> {guest.name}</span>
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (confirm(`Hapus ${guest.name} dari daftar tamu?`)) {
                run(() => deleteGuest(guest.id));
              }
            }}
            className={`${textLinkClass} text-red-800 disabled:opacity-60`}
          >
            Hapus<span className="sr-only"> {guest.name}</span>
          </button>
        </div>
      </div>
      {errorText}
    </li>
  );
}
