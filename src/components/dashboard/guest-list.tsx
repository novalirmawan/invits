"use client";

import { type FormEvent, useState, useTransition } from "react";
import {
  deleteGuest,
  setGuestSent,
  updateGuest,
} from "@/app/dashboard/invitations/guest-actions";
import {
  cardClass,
  cardTitleClass,
  errorClass,
  inputClass,
  primaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { CopyButton } from "@/components/invitation/copy-button";
import { attendanceLabels } from "@/lib/attendance";
import { type Guest, MAX_GROUP_LENGTH, MAX_GUESTS } from "@/lib/guest-input";
import { fillGuestMessage, guestLink, whatsAppUrl } from "@/lib/guest-message";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import { formatPhone } from "@/lib/phone";
import { ExcelLink } from "./excel-link";
import { SuggestField } from "./suggest-field";
import { TextField } from "./text-field";

/** Kosong kalau undangannya belum bisa dibuka tamu. */
type Sending = { invitationUrl: string; message: string } | null;

type Props = {
  guests: Guest[];
  downloadHref: string;
  groups: string[];
  groupSuggestions: string[];
  sending: Sending;
};

const statusFilters = {
  semua: "Semua",
  belum: "Belum dikirimi",
  sudah: "Sudah dikirimi",
};
type StatusFilter = keyof typeof statusFilters;

const ALL = "semua";
const NO_GROUP = "tanpa";
const STEP = 50;

export function GuestList({
  guests,
  downloadHref,
  groups,
  groupSuggestions,
  sending,
}: Props) {
  const [search, setSearch] = useState("");
  // Nama grup diawali "g:", supaya grup bernama "semua" tidak tertukar.
  const [filter, setFilter] = useState(ALL);
  const [status, setStatus] = useState<StatusFilter>("semua");
  const [limit, setLimit] = useState(STEP);

  if (guests.length === 0) {
    return (
      <p className={`${cardClass} text-center text-invits-redup`}>
        Belum ada tamu di daftar.
      </p>
    );
  }

  // Grup yang tamunya sudah habis tidak ada lagi di pilihan.
  const activeFilter =
    filter.startsWith("g:") && !groups.includes(filter.slice(2)) ? ALL : filter;
  const withoutPhone = guests.filter(({ phone }) => !phone).length;
  const query = search.trim().toLowerCase();
  const matches = guests.filter(
    ({ name, group, isSent }) =>
      (status === "semua" || (status === "sudah") === isSent) &&
      name.toLowerCase().includes(query) &&
      (activeFilter === ALL ||
        (activeFilter === NO_GROUP ? !group : `g:${group}` === activeFilter)),
  );

  return (
    <section className={cardClass}>
      <h2 className={cardTitleClass}>
        {guests.length} tamu
        <span className="font-invits-sans text-base font-normal text-invits-redup">
          {" "}
          dari maksimal {MAX_GUESTS.toLocaleString("id-ID")}
        </span>
      </h2>
      <p className="text-invits-redup">
        {guests.filter(({ isSent }) => isSent).length} sudah dikirimi undangan
      </p>
      {withoutPhone > 0 && (
        <p className="mt-1 text-sm text-invits-redup">
          {withoutPhone} tamu belum punya nomor WhatsApp. Isi lewat{" "}
          <strong>Ubah</strong>, atau pilih kontaknya saat mengirim.
        </p>
      )}
      <div className="mt-4">
        <ExcelLink href={downloadHref} />
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
        <div>
          <label htmlFor="guest-status" className="font-medium">
            Status kirim
          </label>
          <select
            id="guest-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter);
              setLimit(STEP);
            }}
            className={inputClass}
          >
            {Object.entries(statusFilters).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p role="status" className="mt-4 text-sm text-invits-redup empty:hidden">
        {matches.length < guests.length &&
          (matches.length > 0
            ? `${matches.length} tamu cocok`
            : "Tidak ada tamu yang cocok.")}
      </p>
      {matches.length > 0 && (
        <ul className="mt-4 divide-y divide-invits-garis border-t border-invits-garis">
          {matches.slice(0, limit).map((guest) => (
            <GuestItem
              key={guest.id}
              guest={guest}
              groupSuggestions={groupSuggestions}
              sending={sending}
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
  sending,
}: {
  guest: Guest;
  groupSuggestions: string[];
  sending: Sending;
}) {
  const [draft, setDraft] = useState<Pick<Guest, "name" | "group" | "phone">>();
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
    <p role="alert" className={`${errorClass} text-sm`}>
      {error}
    </p>
  );

  if (draft) {
    return (
      <li className="py-5">
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            run(() =>
              updateGuest(guest.id, draft.name, draft.group, draft.phone),
            );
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
          <TextField
            type="tel"
            label="Nomor WhatsApp (tidak wajib)"
            value={draft.phone}
            onChange={(phone) => setDraft({ ...draft, phone })}
            maxLength={40}
            placeholder="0812 3456 7890"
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

  const link = sending && guestLink(sending.invitationUrl, guest);
  const { answer } = guest;
  const details = [
    guest.group,
    guest.isSent && "Sudah dikirimi",
    answer &&
      `Jawaban: ${attendanceLabels[answer.attendance]}${
        answer.guestCount > 0 ? `, ${answer.guestCount} orang` : ""
      }`,
  ].filter(Boolean);

  return (
    <li className="py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium wrap-anywhere">{guest.name}</p>
          <p className="text-sm whitespace-nowrap text-invits-redup empty:hidden">
            {formatPhone(guest.phone)}
          </p>
          <p className="text-sm text-invits-redup wrap-anywhere empty:hidden">
            {details.join(" · ")}
          </p>
        </div>
        {sending && link && (
          <a
            href={whatsAppUrl(
              fillGuestMessage(sending.message, { name: guest.name, link }),
              guest.phone,
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (!guest.isSent) run(() => setGuestSent(guest.id, true));
            }}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border border-invits-cokelat px-5 font-medium ${
              guest.isSent
                ? "text-invits-cokelat"
                : "bg-invits-cokelat text-white"
            }`}
          >
            {guest.isSent ? "Kirim Lagi" : "Kirim"}
            <span className="sr-only"> ke {guest.name}</span>
          </a>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5">
        {link && (
          <CopyButton
            text={link}
            label="Salin Link"
            className={textLinkClass}
          />
        )}
        <button
          type="button"
          onClick={() =>
            setDraft({
              name: guest.name,
              group: guest.group,
              phone: formatPhone(guest.phone),
            })
          }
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
        {guest.isSent && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => setGuestSent(guest.id, false))}
            className={`${textLinkClass} disabled:opacity-60`}
          >
            Tandai belum dikirimi
            <span className="sr-only"> {guest.name}</span>
          </button>
        )}
      </div>
      {errorText}
    </li>
  );
}
