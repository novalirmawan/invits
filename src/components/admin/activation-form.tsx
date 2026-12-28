"use client";

import { startTransition, useActionState, useState } from "react";
import type { AdminState } from "@/app/admin/actions";
import {
  errorClass,
  inputClass,
  primaryButtonClass,
  successClass,
} from "@/components/form-styles";
import { CUSTOM_DATE } from "@/lib/active-period";

type Props = {
  title: string;
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  periods: { value: string; label: string; until: string }[];
  /** Yang langsung terpilih, sesuai paket yang dijual */
  defaultPeriod?: string;
  buttonLabel: string;
};

const optionClass =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-invits-garis px-4 py-2.5 transition-colors hover:border-invits-tepi has-checked:border-invits-cokelat has-checked:bg-invits-krem has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-invits-cokelat motion-reduce:transition-none";

export function ActivationForm({
  title,
  action,
  periods,
  defaultPeriod = "",
  buttonLabel,
}: Props) {
  const [period, setPeriod] = useState(defaultPeriod);
  const [state, submit, isPending] = useActionState(
    async (previous: AdminState, formData: FormData) => {
      const next = await action(previous, formData);
      // Dikosongkan setelah berhasil, supaya tidak tertambah tanpa sengaja.
      if (next.message) setPeriod("");
      return next;
    },
    {},
  );
  const [date, setDate] = useState("");
  const selected = periods.find(({ value }) => value === period);

  return (
    <form
      className="mt-4"
      // Bukan lewat "action", supaya pilihannya tidak hilang kalau gagal.
      onSubmit={(event) => {
        event.preventDefault();
        const until = selected?.until ?? date.split("-").reverse().join("-");
        if (!confirm(`Aktifkan "${title}" sampai ${until}?`)) return;
        const formData = new FormData(event.currentTarget);
        startTransition(() => submit(formData));
      }}
    >
      <fieldset className="space-y-2.5">
        <legend className="sr-only">Masa aktif</legend>
        {periods.map(({ value, label, until }) => (
          <label key={value} className={optionClass}>
            <input
              type="radio"
              name="period"
              value={value}
              required
              checked={period === value}
              onChange={() => setPeriod(value)}
              className="size-5 shrink-0 accent-invits-cokelat outline-none"
            />
            <span>
              <span className="block font-medium">{label}</span>
              <span className="block text-sm text-invits-redup">
                sampai {until}
              </span>
            </span>
          </label>
        ))}
        <label className={optionClass}>
          <input
            type="radio"
            name="period"
            value={CUSTOM_DATE}
            required
            checked={period === CUSTOM_DATE}
            onChange={() => setPeriod(CUSTOM_DATE)}
            className="size-5 shrink-0 accent-invits-cokelat outline-none"
          />
          <span className="font-medium">Pilih tanggal sendiri</span>
        </label>
      </fieldset>
      {period === CUSTOM_DATE && (
        <div className="mt-4">
          <label htmlFor="date" className="font-medium">
            Aktif sampai akhir tanggal
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={inputClass}
          />
        </div>
      )}
      <p role="alert" className={`${errorClass} mt-4`}>
        {state.error}
      </p>
      <p role="status" className={`${successClass} mt-4`}>
        {state.message}
      </p>
      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} mt-4 w-full sm:w-auto`}
      >
        {isPending ? "Menyimpan…" : buttonLabel}
      </button>
    </form>
  );
}
