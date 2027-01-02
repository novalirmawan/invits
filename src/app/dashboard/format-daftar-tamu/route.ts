import { GUEST_COLUMNS } from "@/lib/guest-import";
import { MAX_GROUP_LENGTH, MAX_GUESTS } from "@/lib/guest-input";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import { xlsxResponse } from "@/lib/xlsx";

/** Format kosong untuk mengunggah daftar tamu dari Excel. */
export function GET() {
  const { name, group, phone } = GUEST_COLUMNS;
  return xlsxResponse("Format daftar tamu Invits", [
    {
      name: "Daftar tamu",
      columns: [
        { title: name, width: 34 },
        { title: group, width: 22 },
        // Tanpa format teks, Excel membuang angka 0 di depan nomor.
        { title: phone, width: 24, isText: true },
      ],
      rows: [],
    },
    {
      name: "Petunjuk",
      columns: [
        { title: "Kolom", width: 20 },
        { title: "Cara mengisi", width: 60 },
        { title: "Contoh", width: 26, isText: true },
      ],
      rows: [
        [
          name,
          `Wajib. Satu tamu per baris, maksimal ${MAX_NAME_LENGTH} huruf.`,
          "Ibu Sari & Keluarga",
        ],
        [
          group,
          `Boleh dikosongkan. Bebas ditulis sendiri, maksimal ${MAX_GROUP_LENGTH} huruf.`,
          "Teman SMA",
        ],
        [
          phone,
          "Boleh dikosongkan. Nomor luar negeri diawali + dan kode negara.",
          "0812 3456 7890",
        ],
        [
          "Penting",
          `Isi di lembar "Daftar tamu", bukan di lembar ini. Jangan mengubah baris judulnya. Maksimal ${MAX_GUESTS.toLocaleString("id-ID")} tamu per undangan.`,
          null,
        ],
        [
          "Setelah diisi",
          "Simpan sebagai Excel (.xlsx), lalu unggah di menu Tamu & Bagikan.",
          null,
        ],
      ],
    },
  ]);
}
