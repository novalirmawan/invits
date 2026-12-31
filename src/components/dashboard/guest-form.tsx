"use client";

import { type FormEvent, useState, useTransition } from "react";
import { addGuests } from "@/app/dashboard/invitations/guest-actions";
import {
  cardClass,
  cardTitleClass,
  errorClass,
  inputClass,
  primaryButtonClass,
  successClass,
} from "@/components/form-styles";
import { MAX_GROUP_LENGTH, parseGuestLines } from "@/lib/guest-input";
import { SuggestField } from "./suggest-field";
import { TextField } from "./text-field";

type Props = { invitationId: string; groupSuggestions: string[] };

export function GuestForm({ invitationId, groupSuggestions }: Props) {
  const [names, setNames] = useState("");
  const [group, setGroup] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{ error?: string; message?: string }>(
    {},
  );
  const [isPending, startTransition] = useTransition();

  const hasManyNames = parseGuestLines(names).names.length > 1;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setResult({});
    startTransition(async () => {
      const next = await addGuests(
        invitationId,
        names,
        group,
        hasManyNames ? "" : phone,
      ).catch(() => ({
        error: "Gagal. Periksa internet Anda, lalu coba lagi.",
        message: undefined,
      }));
      setResult(next);
      // Grup dibiarkan, karena tamu berikutnya sering dari grup yang sama.
      if (next.message) {
        setNames("");
        setPhone("");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-5`}>
      <div>
        <label htmlFor="guest-names" className={cardTitleClass}>
          Tambah tamu
        </label>
        <textarea
          id="guest-names"
          required
          rows={4}
          value={names}
          onChange={(event) => setNames(event.target.value)}
          placeholder={"Budi Santoso\nIbu Sari & Keluarga"}
          aria-describedby="guest-names-hint"
          className={`${inputClass} py-2.5`}
        />
        <p id="guest-names-hint" className="mt-1.5 text-sm text-invits-redup">
          Satu nama per baris. Bisa ditempel sekaligus dari Catatan, WhatsApp,
          atau Excel.
        </p>
      </div>
      {hasManyNames ? (
        <p className="text-sm text-invits-redup">
          Nomor WhatsApp bisa diisi setelah ditambahkan, lewat tombol Ubah pada
          setiap tamu.
        </p>
      ) : (
        <TextField
          type="tel"
          label="Nomor WhatsApp (tidak wajib)"
          value={phone}
          onChange={setPhone}
          maxLength={40}
          placeholder="0812 3456 7890"
          hint="Kalau diisi, tombol Kirim langsung membuka chat tamu ini."
        />
      )}
      <SuggestField
        label="Grup (boleh dikosongkan)"
        value={group}
        onChange={setGroup}
        suggestions={groupSuggestions}
        maxLength={MAX_GROUP_LENGTH}
        placeholder="Contoh: Teman SMA"
        hint="Ketik nama grup sendiri, atau pilih dari saran."
      />
      <div>
        <p role="alert" className={`${errorClass} mb-3`}>
          {result.error}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className={`${primaryButtonClass} w-full sm:w-auto`}
        >
          {isPending ? "Menambahkan…" : "Tambah ke Daftar"}
        </button>
        <p role="status" className={`${successClass} mt-3`}>
          {result.message}
        </p>
      </div>
    </form>
  );
}
