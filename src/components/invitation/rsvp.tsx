"use client";

import { Suspense, use, useId, useState, type FormEvent } from "react";
import { MAX_NAME_LENGTH } from "@/lib/guest-name";
import type { Attendance, Wish } from "@/types/invitation";

type ClassNames = Record<
  | "heading"
  | "field"
  | "option"
  | "note"
  | "button"
  | "secondaryButton"
  | "wish",
  string
>;

type Props = {
  guestName: Promise<string | null>;
  initialWishes: Wish[];
  classNames: ClassNames;
};

type Answer = Omit<Wish, "id"> & { guestCount: number };

const MAX_MESSAGE_LENGTH = 500;
const MAX_GUESTS = 5;
const ATTENDANCE_LABEL: Record<Attendance, string> = {
  hadir: "Hadir",
  "tidak-hadir": "Tidak Hadir",
  ragu: "Ragu",
};
const ATTENDANCE_OPTIONS = Object.entries(ATTENDANCE_LABEL) as [
  Attendance,
  string,
][];

/**
 * Formulir kehadiran dan daftar ucapan.
 * Versi demo: jawaban hanya disimpan di layar. Penyimpanan ke database,
 * pemeriksaan di server, dan anti-spam dibuat di Milestone 4.
 */
export function Rsvp({ guestName, initialWishes, classNames }: Props) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [isEditing, setIsEditing] = useState(true);

  // Mengirim ulang mengganti jawaban lama, bukan menambah yang baru.
  const wishes: Wish[] = answer?.message
    ? [{ ...answer, id: "jawaban-saya" }, ...initialWishes]
    : initialWishes;

  return (
    <>
      <p className={`mt-6 px-4 py-3 text-center text-sm text-balance ${classNames.note}`}>
        Ini halaman demo. Jawaban Anda tidak disimpan dan hilang saat halaman
        dimuat ulang.
      </p>

      {answer && !isEditing ? (
        <div className="mt-10 text-center">
          <p role="status" className="wrap-anywhere">
            Terima kasih, {answer.name}. Jawaban Anda:{" "}
            <strong>{ATTENDANCE_LABEL[answer.attendance]}</strong>
            {answer.attendance !== "tidak-hadir" &&
              `, ${answer.guestCount} orang`}
            .
          </p>
          <button
            type="button"
            autoFocus
            onClick={() => setIsEditing(true)}
            className={`mt-5 ${classNames.secondaryButton}`}
          >
            Ubah Jawaban
          </button>
        </div>
      ) : (
        <Suspense>
          <RsvpForm
            guestName={guestName}
            answer={answer}
            classNames={classNames}
            onSubmit={(next) => {
              setAnswer(next);
              setIsEditing(false);
            }}
          />
        </Suspense>
      )}

      {wishes.length > 0 && (
        <div className="mt-16">
          <h3 className={`text-center ${classNames.heading}`}>
            Ucapan &amp; doa
          </h3>
          <ul className="mt-6">
            {wishes.map((wish) => (
              <li key={wish.id} className={`py-5 ${classNames.wish}`}>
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
        </div>
      )}
    </>
  );
}

function RsvpForm({
  guestName,
  answer,
  classNames,
  onSubmit,
}: {
  guestName: Promise<string | null>;
  answer: Answer | null;
  classNames: ClassNames;
  onSubmit: (answer: Answer) => void;
}) {
  const nameFromLink = use(guestName);
  const id = useId();
  const [attendance, setAttendance] = useState(answer?.attendance);
  const fieldClass = `mt-2 block min-h-12 w-full px-4 py-2.5 ${classNames.field}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!attendance) return;
    const data = new FormData(event.currentTarget);
    onSubmit({
      name: String(data.get("name")).trim(),
      attendance,
      guestCount: Number(data.get("guestCount") ?? 0),
      message: String(data.get("message")).trim(),
    });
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
              className={`relative flex min-h-12 cursor-pointer items-center justify-center px-1 text-center ${classNames.option}`}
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
        <div>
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

      <button type="submit" className={`w-full ${classNames.button}`}>
        Kirim Jawaban
      </button>
    </form>
  );
}
