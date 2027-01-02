// Urutan langkah di editor undangan. Dipakai menu, Ringkasan, dan tombol lanjut.

export type StepState = "done" | "todo" | "optional";

/** Kelengkapan setiap langkah isian, menurut alamat halamannya. */
export type EditProgress = Record<string, StepState>;

export type EditStep = { path: string; label: string; hint: string };

export const contentSteps: EditStep[] = [
  {
    path: "/info-dasar",
    label: "Info dasar",
    hint: "Nama, alamat link, tema, musik, serta kata pembuka dan penutup",
  },
  {
    path: "/mempelai",
    label: "Mempelai",
    hint: "Nama kedua mempelai, orang tua, dan kisah cinta",
  },
  { path: "/acara", label: "Acara", hint: "Tanggal, jam, dan tempat" },
  {
    path: "/foto",
    label: "Foto & Galeri",
    hint: "Foto sampul, mempelai, dan galeri",
  },
  {
    path: "/amplop",
    label: "Amplop & Kado",
    hint: "Rekening atau alamat kado",
  },
];

const previewStep: EditStep = {
  path: "/pratinjau",
  label: "Preview",
  hint: "Lihat tampilannya sebelum diterbitkan",
};
const publishStep: EditStep = {
  path: "/terbitkan",
  label: "Terbitkan",
  hint: "Supaya undangan bisa dibuka tamu",
};

/** Setelah semua isian. Isi demo tema tidak perlu diterbitkan. */
export function getFinalSteps(
  isDemo: boolean,
  isPublished = false,
): [EditStep, ...EditStep[]] {
  if (isDemo) {
    return [{ ...previewStep, hint: "Tampilan demo di HP dan laptop" }];
  }
  return [
    previewStep,
    // Halamannya sama, tetapi isinya sisa waktu dan cara memperpanjang.
    isPublished ? { ...publishStep, label: "Status Undangan" } : publishStep,
  ];
}

export function editorPath(invitationId: string, path = ""): string {
  return `/dashboard/invitations/${invitationId}${path}`;
}

/** Yang ditampilkan tombol bawah di setiap langkah */
export type StepFlow = {
  /** Undangan yang belum terbit dituntun dari satu langkah ke berikutnya */
  isGuided: boolean;
  previousHref: string;
  next: EditStep & { href: string };
  /** Tulisan tombol lanjut kalau tidak ada yang perlu disimpan */
  continueLabel: string;
  summaryHref: string;
};
