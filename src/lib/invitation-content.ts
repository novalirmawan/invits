import type { Person, StoryItem } from "@/types/invitation";
import { MAX_MUSIC_START } from "./custom-music";

// Isi kolom "content" di tabel invitations. Pemilik undangan bisa menulis JSON
// apa saja lewat API, jadi selalu baca lewat readContent().

export type PersonContent = Required<Omit<Person, "photoUrl">>;
export type StoryContent = Required<Omit<StoryItem, "id">>;

export type InvitationContent = {
  bride: PersonContent;
  groom: PersonContent;
  openingText: string;
  closingText: string;
  loveStory: StoryContent[];
};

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
      }))
      .filter(({ title, date, text }) => title || date || text)
      .slice(0, contentLimits.storyCount),
  };
}
