"use client";

import { type FormEvent, useState, useTransition } from "react";
import { addGuests } from "@/app/dashboard/invitations/guest-actions";
import { inputClass, primaryButtonClass } from "@/components/form-styles";
import { MAX_GROUP_LENGTH } from "@/lib/guest-input";
import { SuggestField } from "./suggest-field";

type Props = { invitationId: string; groupSuggestions: string[] };

export function GuestForm({ invitationId, groupSuggestions }: Props) {
  const [names, setNames] = useState("");
  const [group, setGroup] = useState("");
  const [result, setResult] = useState<{ error?: string; message?: string }>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setResult({});
    startTransition(async () => {
      const next = await addGuests(invitationId, names, group).catch(() => ({
        error: "Gagal. Periksa internet Anda, lalu coba lagi.",
        message: undefined,
      }));
      setResult(next);
      // Grup dibiarkan, karena tamu berikutnya sering dari grup yang sama.
      if (next.message) setNames("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-lg space-y-5">
      <div>
        <label htmlFor="guest-names" className="font-medium">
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
        <p id="guest-names-hint" className="mt-1.5 text-sm text-stone-600">
          Satu nama per baris. Bisa ditempel sekaligus dari Catatan, WhatsApp,
          atau Excel.
        </p>
      </div>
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
        <p role="alert" className="mb-3 text-red-800 wrap-anywhere empty:hidden">
          {result.error}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className={`${primaryButtonClass} w-full sm:w-auto`}
        >
          {isPending ? "Menambahkan…" : "Tambah ke Daftar"}
        </button>
        <p role="status" className="mt-3 empty:hidden">
          {result.message}
        </p>
      </div>
    </form>
  );
}
