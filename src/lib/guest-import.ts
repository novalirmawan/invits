import {
  cleanGuestName,
  type Guest,
  guestKey,
  MAX_GROUP_LENGTH,
} from "./guest-input";
import { MAX_NAME_LENGTH } from "./guest-name";
import { parsePhone } from "./phone";

/** Judul kolom di file unduhan dan di format kosong. */
export const GUEST_COLUMNS = {
  name: "Nama",
  group: "Grup",
  phone: "Nomor WhatsApp",
};
type Column = keyof typeof GUEST_COLUMNS;

/** Batas baris yang dibaca dari satu file, supaya kirimannya tidak terlalu besar. */
export const MAX_IMPORT_ROWS = 2000;

/** Satu baris Excel apa adanya. `row` adalah nomor barisnya di Excel. */
export type ImportRow = { row: number } & Record<Column, string>;
export type SheetRow = { row: number; cells: string[] };

export type ImportCheck = {
  added: Pick<Guest, "name" | "group" | "phone">[];
  /** Tamu yang sudah ada dan nomornya masih kosong */
  filled: Pick<Guest, "id" | "phone">[];
  /** Sudah ada di daftar atau berulang di file */
  skipped: number;
  problems: { row: number; name: string; reason: string }[];
};

// Pelanggan sering memakai file sendiri, jadi sebutan lain juga dikenali.
const titles: Record<Column, RegExp> = {
  name: /^(nama|nama tamu|nama lengkap|name)$/,
  group: /^(grup|group|kelompok|kategori)$/,
  // "No." saja tidak dikenali, karena biasanya nomor urut.
  phone:
    /^((no|nomor|nomer) (telepon|telp|hp|wa|whatsapp|handphone)|wa|whatsapp|hp|telepon)$/,
};
const HEADER_SEARCH_ROWS = 10;

/** Cari baris judul, lalu ambil isinya. `null` kalau tidak ada kolom Nama. */
export function readGuestRows(sheet: SheetRow[]): ImportRow[] | null {
  for (const [index, { cells }] of sheet
    .slice(0, HEADER_SEARCH_ROWS)
    .entries()) {
    const names = cells.map((cell) =>
      cell
        .toLowerCase()
        .replace(/[^a-z]+/g, " ")
        .trim(),
    );
    const find = (column: Column) =>
      names.findIndex((name) => titles[column].test(name));
    const at = {
      name: find("name"),
      group: find("group"),
      phone: find("phone"),
    };
    if (at.name < 0) continue;
    return sheet
      .slice(index + 1)
      .map(({ row, cells }) => ({
        row,
        name: cells[at.name] ?? "",
        group: cells[at.group] ?? "",
        phone: cells[at.phone] ?? "",
      }))
      .filter(({ name, group, phone }) => (name + group + phone).trim());
  }
  return null;
}

/**
 * Pilah baris Excel: mana yang ditambahkan, dilengkapi nomornya, dilewati,
 * atau perlu diperbaiki. Dipakai untuk ringkasan di layar, dan dijalankan lagi
 * di server sebelum disimpan.
 */
export function checkGuestRows(
  rows: ImportRow[],
  existing: Pick<Guest, "id" | "name" | "group" | "phone">[],
): ImportCheck {
  const result: ImportCheck = {
    added: [],
    filled: [],
    skipped: 0,
    problems: [],
  };
  type Known = { phone: string; row?: number; setPhone: (to: string) => void };
  const known = new Map<string, Known>();
  for (const guest of existing) {
    known.set(guestKey(guest), {
      phone: guest.phone,
      setPhone: (phone) => result.filled.push({ id: guest.id, phone }),
    });
  }

  for (const row of rows) {
    const name = cleanGuestName(row.name);
    const group = row.group.replace(/\s+/g, " ").trim();
    const phone = parsePhone(row.phone);
    const fail = (reason: string) =>
      result.problems.push({ row: row.row, name: row.name.trim(), reason });

    if (!row.name.trim()) {
      fail("Nama masih kosong.");
      continue;
    }
    if (!name) {
      fail(`Nama maksimal ${MAX_NAME_LENGTH} huruf.`);
      continue;
    }
    if (group.length > MAX_GROUP_LENGTH) {
      fail(`Nama grup maksimal ${MAX_GROUP_LENGTH} huruf.`);
      continue;
    }
    if (phone === null) {
      fail(`Nomor WhatsApp belum benar: ${row.phone.trim().slice(0, 40)}`);
      continue;
    }

    const key = guestKey({ name, group });
    const same = known.get(key);
    if (!same) {
      const guest = { name, group, phone };
      result.added.push(guest);
      known.set(key, {
        phone,
        row: row.row,
        setPhone: (to) => {
          guest.phone = to;
        },
      });
    } else if (phone && !same.phone) {
      same.setPhone(phone);
      same.phone = phone;
    } else if (phone && phone !== same.phone) {
      // Bisa jadi dua orang berbeda, jadi tidak dilewati diam-diam.
      fail(
        same.row
          ? `Nama dan grupnya sama dengan baris ${same.row}, tetapi nomornya berbeda. Bedakan nama atau grupnya.`
          : "Sudah ada di daftar dengan nomor lain. Ganti nomornya lewat Ubah di daftar tamu.",
      );
    } else {
      result.skipped += 1;
    }
  }
  return result;
}
