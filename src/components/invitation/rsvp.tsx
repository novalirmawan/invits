"use client";

import {
  Suspense,
  use,
  useId,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import { getWishes, type RsvpAnswer, submitRsvp } from "@/lib/rsvp-api";
import type { RsvpSource } from "@/themes/types";
import type { Attendance, Wish, WishPage } from "@/types/invitation";
import { CheckIcon } from "./check-icon";
import { useSavedRsvp } from "./use-saved-rsvp";

type ClassNames = Record<
  | "heading"
  | "field"
  | "option"
  | "note"
  | "button"
  | "secondaryButton"
  | "wish"
  /** Lingkaran centang setelah jawaban terkirim */
  | "check",
  string
>;

type Props = {
  guestName: Promise<string | null>;
  source: RsvpSource;
  classNames: ClassNames;
};

const MAX_MESSAGE_LENGTH = 500;
const MAX_GUESTS = 5;
const OWN_WISH_ID = "jawaban-saya";
const ATTENDANCE_LABEL: Record<Attendance, string> = {
  hadir: "Hadir",
  "tidak-hadir": "Tidak Hadir",
  ragu: "Ragu",
};
const ATTENDANCE_OPTIONS = Object.entries(ATTENDANCE_LABEL) as [
  Attendance,
  string,
][];

const NOTES = {
  demo: "Ini halaman demo. Jawaban Anda tidak disimpan dan hilang saat halaman dimuat ulang.",
  preview:
    "Ini baru preview. Jawaban di sini tidak disimpan. Setelah terbit, jawaban dan ucapan tamu tampil di bagian ini.",
};

const SEND_ERRORS: Record<string, string> = {
  rate_limited: "Terlalu banyak kiriman. Tunggu 10 menit, lalu coba lagi.",
  not_active:
    "Undangan ini sudah tidak aktif, jadi jawaban tidak bisa dikirim.",
  full: "Undangan ini tidak bisa menerima jawaban lagi. Silakan hubungi pasangan yang mengundang.",
};

/** Formulir kehadiran dan daftar ucapan. */
export function Rsvp({ guestName, source, classNames }: Props) {
  return (
    <Suspense>
      {source.mode === "live" ? (
        <LiveRsvp
          slug={source.slug}
          guestCode={source.guestCode}
          firstPage={source}
          guestName={guestName}
          classNames={classNames}
        />
      ) : (
        <TrialRsvp
          mode={source.mode}
          wishes={source.wishes}
          guestName={guestName}
          classNames={classNames}
        />
      )}
    </Suspense>
  );
}

/** Untuk demo dan pratinjau: jawaban hanya disimpan di layar. */
function TrialRsvp({
  mode,
  wishes,
  guestName,
  classNames,
}: {
  mode: keyof typeof NOTES;
  wishes: Wish[];
  guestName: Promise<string | null>;
  classNames: ClassNames;
}) {
  const nameFromLink = use(guestName);
  const [answer, setAnswer] = useState<RsvpAnswer | null>(null);
  return (
    <>
      <p
        className={`mt-6 px-4 py-3 text-center text-sm text-balance ${classNames.note}`}
      >
        {NOTES[mode]}
      </p>
      <AnswerArea
        answer={answer}
        nameFromLink={nameFromLink}
        classNames={classNames}
        onSend={async (next) => setAnswer(next)}
      />
      <WishList wishes={withOwnWish(wishes, answer)} classNames={classNames} />
    </>
  );
}

function LiveRsvp({
  slug,
  guestCode,
  firstPage,
  guestName,
  classNames,
}: {
  slug: string;
  guestCode: Promise<string | null>;
  firstPage: WishPage;
  guestName: Promise<string | null>;
  classNames: ClassNames;
}) {
  const nameFromLink = use(guestName);
  const code = use(guestCode);
  const { saved, save, createKey } = useSavedRsvp(slug, code ?? nameFromLink);
  const [{ wishes, next }, setPage] = useState(firstPage);
  const [loading, setLoading] = useState<"idle" | "busy" | "failed">("idle");

  async function send(answer: RsvpAnswer) {
    const senderKey = saved?.senderKey ?? createKey();
    // Kunci disimpan sebelum mengirim. Kalau balasannya hilang di jalan,
    // kiriman ulang memperbarui jawaban tadi, bukan menambah yang baru.
    if (!saved) save({ senderKey });
    const id = await submitRsvp(slug, senderKey, answer, code);
    save({ senderKey, sent: { id, answer } });
  }

  async function loadMore() {
    if (!next) return;
    setLoading("busy");
    try {
      const page = await getWishes(slug, next);
      setPage({ wishes: [...wishes, ...page.wishes], next: page.next });
      setLoading("idle");
    } catch {
      setLoading("failed");
    }
  }

  const answer = saved?.sent?.answer ?? null;
  const others = wishes.filter(({ id }) => id !== saved?.sent?.id);
  return (
    <>
      <AnswerArea
        answer={answer}
        nameFromLink={nameFromLink}
        classNames={classNames}
        onSend={send}
      />
      <WishList wishes={withOwnWish(others, answer)} classNames={classNames}>
        {next && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loading === "busy"}
              className={classNames.secondaryButton}
            >
              {loading === "busy" ? "Memuat…" : "Ucapan Lainnya"}
            </button>
            <p role="alert" className="mt-3 empty:hidden">
              {loading === "failed" && "Ucapan gagal dimuat. Coba lagi."}
            </p>
          </div>
        )}
      </WishList>
    </>
  );
}

function withOwnWish(wishes: Wish[], answer: RsvpAnswer | null): Wish[] {
  return answer?.message ? [{ ...answer, id: OWN_WISH_ID }, ...wishes] : wishes;
}

/** Formulir, atau ringkasan kalau jawabannya sudah terkirim. */
function AnswerArea({
  answer,
  nameFromLink,
  classNames,
  onSend,
}: {
  answer: RsvpAnswer | null;
  nameFromLink: string | null;
  classNames: ClassNames;
  onSend: (answer: RsvpAnswer) => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  // Fokus hanya dipindah setelah mengirim, bukan saat halaman baru dibuka.
  const [hasSent, setHasSent] = useState(false);

  if (!answer || isEditing) {
    return (
      <RsvpForm
        nameFromLink={nameFromLink}
        answer={answer}
        classNames={classNames}
        onSend={async (next) => {
          setHasSent(true);
          await onSend(next);
          setIsEditing(false);
        }}
      />
    );
  }
  return (
    <div className="animasi-baru mt-10 text-center">
      <CheckIcon
        className={`mx-auto mb-4 size-14 rounded-full p-3.5 ${classNames.check}`}
      />
      <p role="status" className="wrap-anywhere">
        Terima kasih, {answer.name}. Jawaban Anda:{" "}
        <strong>{ATTENDANCE_LABEL[answer.attendance]}</strong>
        {answer.attendance !== "tidak-hadir" && `, ${answer.guestCount} orang`}.
      </p>
      <button
        type="button"
        autoFocus={hasSent}
        onClick={() => setIsEditing(true)}
        className={`mt-5 ${classNames.secondaryButton}`}
      >
        Ubah Jawaban
      </button>
    </div>
  );
}

function WishList({
  wishes,
  classNames,
  children,
}: {
  wishes: Wish[];
  classNames: ClassNames;
  children?: ReactNode;
}) {
  if (wishes.length === 0) return null;
  return (
    <div className="mt-16">
      <h3 className={`text-center ${classNames.heading}`}>Ucapan &amp; doa</h3>
      <ul className="mt-6">
        {wishes.map((wish) => (
          <li
            key={wish.id}
            className={`py-5 ${wish.id === OWN_WISH_ID ? "animasi-baru" : ""} ${classNames.wish}`}
          >
            <p className="wrap-anywhere">
              <strong>{wish.name}</strong>
              <span className="text-sm">
                {" "}
                ({ATTENDANCE_LABEL[wish.attendance]})
              </span>
            </p>
            <p className="mt-1 whitespace-pre-line wrap-anywhere">
              {wish.message}
            </p>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

function RsvpForm({
  nameFromLink,
  answer,
  classNames,
  onSend,
}: {
  nameFromLink: string | null;
  answer: RsvpAnswer | null;
  classNames: ClassNames;
  onSend: (answer: RsvpAnswer) => Promise<void>;
}) {
  const id = useId();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [attendance, setAttendance] = useState(answer?.attendance);
  const fieldClass = `mt-2 block min-h-12 w-full px-4 py-2.5 ${classNames.field}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!attendance || isSending) return;
    const data = new FormData(event.currentTarget);
    setIsSending(true);
    setError("");
    try {
      await onSend({
        name: String(data.get("name")).trim(),
        attendance,
        guestCount: Number(data.get("guestCount") ?? 0),
        message: String(data.get("message")).trim(),
      });
    } catch (cause) {
      const reason = cause instanceof Error ? String(cause.cause) : "";
      setError(
        SEND_ERRORS[reason] ??
          "Jawaban belum terkirim. Periksa internet Anda, lalu coba lagi.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-6">
      <div>
        <label htmlFor={`${id}-name`} className="font-semibold">
          Nama
        </label>
        <input
          id={`${id}-name`}
          name="name"
          required
          pattern=".*\S.*"
          title="Isi nama Anda"
          maxLength={MAX_NAME_LENGTH}
          autoComplete="name"
          defaultValue={answer?.name ?? nameFromLink ?? ""}
          className={fieldClass}
        />
      </div>

      <fieldset>
        <legend className="font-semibold">Apakah Anda akan hadir?</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {ATTENDANCE_OPTIONS.map(([value, label]) => (
            <label
              key={value}
              className={`relative flex min-h-12 cursor-pointer items-center justify-center px-1 text-center transition duration-300 active:scale-95 ${classNames.option}`}
            >
              <input
                type="radio"
                name="attendance"
                value={value}
                required
                checked={attendance === value}
                onChange={() => setAttendance(value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {attendance && attendance !== "tidak-hadir" && (
        <div className="animasi-baru">
          <label htmlFor={`${id}-count`} className="font-semibold">
            Jumlah tamu, termasuk Anda
          </label>
          <select
            id={`${id}-count`}
            name="guestCount"
            defaultValue={answer?.guestCount || 1}
            className={fieldClass}
          >
            {Array.from({ length: MAX_GUESTS }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} orang
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor={`${id}-message`} className="font-semibold">
          Ucapan dan doa (boleh dikosongkan)
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={4}
          maxLength={MAX_MESSAGE_LENGTH}
          defaultValue={answer?.message}
          className={fieldClass}
        />
      </div>

      <div>
        <p role="alert" className="mb-3 font-semibold empty:hidden">
          {error}
        </p>
        <button
          type="submit"
          disabled={isSending}
          className={`w-full ${classNames.button}`}
        >
          {isSending ? "Mengirim…" : "Kirim Jawaban"}
        </button>
      </div>
    </form>
  );
}
