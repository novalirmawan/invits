"use client";

import { useState, useTransition } from "react";
import { importGuests } from "@/app/dashboard/invitations/guest-actions";
import {
  cardClass,
  cardTitleClass,
  errorClass,
  primaryButtonClass,
  successClass,
  textLinkClass,
} from "@/components/form-styles";
import {
  checkGuestRows,
  type ImportCheck,
  type ImportRow,
  MAX_IMPORT_ROWS,
  readGuestRows,
} from "@/lib/guest-import";
import { type Guest, MAX_GUESTS } from "@/lib/guest-input";
import { readXlsx, XlsxError } from "@/lib/read-xlsx";
import { ExcelLink } from "./excel-link";
import { FilePicker } from "./file-picker";

const PROBLEMS_SHOWN = 20;

type Props = { invitationId: string; guests: Guest[] };
type Chosen = { fileName: string; rows: ImportRow[] };

async function readFile(file: File): Promise<ImportRow[]> {
  const sheets = await readXlsx(file);
  // Lembar pertama yang punya kolom Nama. Lembar Petunjuk tidak ikut dibaca.
  const rows = sheets.map(readGuestRows).find((table) => table !== null);
  if (!rows) {
    throw new XlsxError(
      "Kolom Nama tidak ditemukan. Pakai format dari tombol Unduh Format Excel.",
    );
  }
  if (rows.length === 0) {
    throw new XlsxError(
      'Belum ada tamu di file ini. Isi di lembar "Daftar tamu", lalu simpan.',
    );
  }
  if (rows.length > MAX_IMPORT_ROWS) {
    throw new XlsxError(
      `File ini berisi ${rows.length.toLocaleString("id-ID")} baris. Maksimal ${MAX_GUESTS.toLocaleString("id-ID")} tamu per undangan.`,
    );
  }
  return rows;
}

export function GuestImport({ invitationId, guests }: Props) {
  const [chosen, setChosen] = useState<Chosen>();
  const [result, setResult] = useState<{ error?: string; message?: string }>(
    {},
  );
  const [isPending, startTransition] = useTransition();

  function handlePick([file]: File[]) {
    setChosen(undefined);
    setResult({});
    startTransition(async () => {
      try {
        setChosen({ fileName: file.name, rows: await readFile(file) });
      } catch (error) {
        if (!(error instanceof XlsxError)) console.error(error);
        setResult({
          error:
            error instanceof XlsxError
              ? error.message
              : "File gagal dibaca. Pilih file-nya sekali lagi.",
        });
      }
    });
  }

  function handleSave(rows: ImportRow[]) {
    setResult({});
    startTransition(async () => {
      const next = await importGuests(invitationId, rows).catch(() => ({
        error: "Gagal. Periksa internet Anda, lalu coba lagi.",
        message: undefined,
      }));
      setResult(next);
      if (next.message) setChosen(undefined);
    });
  }

  return (
    <section className={`${cardClass} space-y-4`}>
      <div>
        <h2 className={cardTitleClass}>Unggah dari Excel</h2>
        <p className="mt-1 text-invits-redup">
          Untuk banyak tamu sekaligus dengan grup dan nomor WhatsApp. Unduh
          formatnya, isi, lalu unggah kembali.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <ExcelLink
          href="/dashboard/format-daftar-tamu"
          label="Unduh Format Excel"
        />
        <FilePicker
          label={
            isPending && !chosen ? "Membaca…" : "Unggah File Excel (.xlsx)"
          }
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          disabled={isPending}
          onPick={handlePick}
        />
      </div>
      {chosen && (
        <Preview
          fileName={chosen.fileName}
          check={checkGuestRows(chosen.rows, guests)}
          guestCount={guests.length}
          isPending={isPending}
          onSave={() => handleSave(chosen.rows)}
          onCancel={() => {
            setChosen(undefined);
            setResult({});
          }}
        />
      )}
      <p role="alert" className={errorClass}>
        {result.error}
      </p>
      <p role="status" className={successClass}>
        {result.message}
      </p>
    </section>
  );
}

function Preview({
  fileName,
  check: { added, filled, skipped, problems },
  guestCount,
  isPending,
  onSave,
  onCancel,
}: {
  fileName: string;
  check: ImportCheck;
  guestCount: number;
  isPending: boolean;
  onSave: () => void;
  onCancel: () => void;
}) {
  const room = MAX_GUESTS - guestCount;
  const isFull = added.length > room;
  const canSave = !isFull && added.length + filled.length > 0;

  return (
    <div className="space-y-4 rounded-xl border border-invits-garis bg-invits-krem p-4">
      <div role="status">
        <p className="text-sm text-invits-redup wrap-anywhere">{fileName}</p>
        <ul className="mt-1 space-y-1">
          <li className="font-semibold">
            {added.length} tamu siap ditambahkan
          </li>
          {filled.length > 0 && (
            <li>{filled.length} tamu lama dilengkapi nomornya</li>
          )}
          {skipped > 0 && (
            <li>{skipped} dilewati karena sudah ada di daftar atau berulang</li>
          )}
          {problems.length > 0 && (
            <li className="text-red-800">
              {problems.length} perlu diperbaiki, tidak ikut ditambahkan
            </li>
          )}
        </ul>
      </div>
      {isFull && (
        <p className={errorClass}>
          Daftar tamu maksimal {MAX_GUESTS.toLocaleString("id-ID")} nama, dan
          tersisa tempat untuk {room}. Kurangi isi file-nya, lalu pilih lagi.
        </p>
      )}
      {problems.length > 0 && (
        <div>
          <ul className="divide-y divide-invits-garis border-y border-invits-garis text-sm">
            {problems.slice(0, PROBLEMS_SHOWN).map(({ row, name, reason }) => (
              <li key={row} className="py-2 wrap-anywhere">
                <strong>
                  Baris {row}
                  {name && `, ${name.slice(0, 60)}`}
                </strong>
                <br />
                {reason}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-invits-redup">
            {problems.length > PROBLEMS_SHOWN &&
              `Dan ${problems.length - PROBLEMS_SHOWN} baris lainnya. `}
            Perbaiki di Excel, lalu unggah lagi. Tamu yang sudah masuk tidak
            akan digandakan.
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {canSave && (
          <button
            type="button"
            disabled={isPending}
            onClick={onSave}
            className={primaryButtonClass}
          >
            {isPending
              ? "Menyimpan…"
              : added.length > 0
                ? `Tambahkan ${added.length} Tamu`
                : "Lengkapi Nomornya"}
          </button>
        )}
        <button
          type="button"
          disabled={isPending}
          onClick={onCancel}
          className={textLinkClass}
        >
          Batal
        </button>
      </div>
    </div>
  );
}
