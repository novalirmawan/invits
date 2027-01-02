import type { Person, StoryItem } from "@/types/invitation";
import { MAX_MUSIC_START } from "./custom-music";
import { isPhotoPath } from "./photos";

// Isi kolom "content" di tabel invitations. Pemilik undangan bisa menulis JSON
// apa saja lewat API, jadi selalu baca lewat readContent().

export type PersonContent = Required<Omit<Person, "photoUrl">>;
export type StoryContent = Required<Omit<StoryItem, "id" | "photoUrl">> & {
  /** Alamat file di penyimpanan. Kosong berarti tanpa foto */
  photo: string;
};

export type InvitationContent = {
  bride: PersonContent;
  groom: PersonContent;
  openingText: string;
  closingText: string;
  loveStory: StoryContent[];
};

/** Kata pembuka dan penutup, disimpan lewat halaman Info dasar. */
export type WordsContent = Pick<
  InvitationContent,
  "openingText" | "closingText"
>;
/** Yang disimpan lewat halaman Mempelai */
export type CoupleContent = Omit<InvitationContent, keyof WordsContent>;

export const contentLimits = {
  fullName: 100,
  nickname: 30,
  parentsLabel: 50,
  parents: 150,
  // Alamat lengkap boleh ditempel, lalu diambil nama akunnya saja.
  instagramInput: 200,
  paragraph: 500,
  storyTitle: 80,
  storyDate: 40,
  storyText: 600,
  storyCount: 10,
};

const defaultOpeningText =
  "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dan memberi doa restu di hari pernikahan kami.";
const defaultClosingText =
  "Kehadiran dan doa restu Anda adalah hadiah yang sangat berarti bagi kami dan keluarga.";

/** "@nama" atau "https://instagram.com/nama/" jadi "nama". `null` kalau salah. */
export function parseInstagram(input: string): string | null {
  const name = input
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  return /^[a-z0-9._]{1,30}$/i.test(name) ? name : null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function readText(value: unknown, maxLength: number, fallback = "") {
  if (typeof value !== "string") return fallback;
  return (
    value
      .replace(/\r\n?/g, "\n")
      .trim()
      .slice(0, maxLength)
      // Emoji yang terpotong di batas panjang ditolak database.
      .replace(/[\ud800-\udbff]$/, "")
  );
}

function readPerson(value: unknown): PersonContent {
  const person = asRecord(value);
  return {
    fullName: readText(person.fullName, contentLimits.fullName),
    nickname: readText(person.nickname, contentLimits.nickname),
    parentsLabel: readText(person.parentsLabel, contentLimits.parentsLabel),
    parents: readText(person.parents, contentLimits.parents),
    instagram:
      parseInstagram(
        readText(person.instagram, contentLimits.instagramInput),
      ) ?? "",
  };
}

/**
 * Detik mulai lagu. Terpisah dari readContent(), karena disimpan lewat halaman
 * Info dasar dan tidak boleh tertimpa halaman Mempelai.
 */
export function readMusicStart(value: unknown): number {
  const start = Number(asRecord(value).musicStart);
  return Number.isInteger(start) && start > 0 && start <= MAX_MUSIC_START
    ? start
    : 0;
}

export function readContent(value: unknown): InvitationContent {
  const content = asRecord(value);
  const loveStory = Array.isArray(content.loveStory) ? content.loveStory : [];
  return {
    bride: readPerson(content.bride),
    groom: readPerson(content.groom),
    openingText: readText(
      content.openingText,
      contentLimits.paragraph,
      defaultOpeningText,
    ),
    closingText: readText(
      content.closingText,
      contentLimits.paragraph,
      defaultClosingText,
    ),
    loveStory: loveStory
      .map(asRecord)
      .map((story) => ({
        title: readText(story.title, contentLimits.storyTitle),
        date: readText(story.date, contentLimits.storyDate),
        text: readText(story.text, contentLimits.storyText),
        photo: isPhotoPath(story.photo) ? story.photo : "",
      }))
      .filter(({ title, date, text, photo }) => title || date || text || photo)
      .slice(0, contentLimits.storyCount),
  };
}

/** Kesalahan yang harus diperbaiki pelanggan sebelum isian bisa disimpan. */
export function findContentError(input: unknown): string | undefined {
  const people = [
    ["wanita", "bride"],
    ["pria", "groom"],
  ] as const;
  for (const [label, key] of people) {
    const { instagram } = asRecord(asRecord(input)[key]);
    if (
      typeof instagram === "string" &&
      instagram.trim() &&
      !parseInstagram(instagram)
    ) {
      return `Instagram mempelai ${label} belum benar. Contoh: nama.akun`;
    }
  }
  const untitled = readContent(input).loveStory.findIndex(
    ({ title }) => !title,
  );
  if (untitled !== -1) return `Isi judul untuk cerita ke-${untitled + 1}.`;
}
