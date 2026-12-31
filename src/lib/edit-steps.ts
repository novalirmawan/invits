// Urutan langkah di editor undangan. Dipakai menu, Ringkasan, dan tombol lanjut.

export type StepState = "done" | "todo" | "optional";

/** Kelengkapan setiap langkah isian, menurut alamat halamannya. */
export type EditProgress = Record<string, StepState>;

export type EditStep = { path: string; label: string; hint: string };

export const contentSteps: EditStep[] = [
  {
    path: "/info-dasar",
    label: "Info dasar",
    hint: "Nama, alamat link, tema, dan musik",
  },
  {
    path: "/mempelai",
    label: "Mempelai",
    hint: "Nama kedua mempelai dan orang tua",
  },
  { path: "/acara", label: "Acara", hint: "Tanggal, jam, dan tempat" },
  { path: "/foto", label: "Foto", hint: "Foto sampul, mempelai, dan galeri" },
  { path: "/amplop", label: "Amplop", hint: "Rekening atau alamat kado" },
];

const publishStep: EditStep = {
  path: "/terbitkan",
  label: "Periksa & terbitkan",
  hint: "Lihat hasilnya, lalu terbitkan",
};
/** Halamannya sama, tetapi isinya link dan sisa waktu. */
const publishedStep: EditStep = {
  ...publishStep,
  label: "Link & masa aktif",
};
const demoResultStep: EditStep = {
  path: "/pratinjau",
  label: "Lihat hasil",
  hint: "Tampilan demo di HP dan laptop",
};

/** Langkah terakhir. Isi demo tema tidak perlu diterbitkan. */
export function getFinalStep(isDemo: boolean, isPublished = false): EditStep {
  if (isDemo) return demoResultStep;
  return isPublished ? publishedStep : publishStep;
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
