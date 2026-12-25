"use client";

import { startTransition, useActionState, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { inputClass, textLinkClass } from "@/components/form-styles";
import {
  type EventInput,
  eventLimits,
  timeZoneOptions,
} from "@/lib/event-input";
import type { TimeZone } from "@/types/invitation";
import { SaveBar } from "./save-bar";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, events: EventInput[]) => Promise<SaveState>;
  events: EventInput[];
};

/** Acara tambahan biasanya di hari dan tempat yang sama, jadi disalin. */
function createEvent(previous?: EventInput): EventInput {
  return {
    date: "",
    timeZone: "Asia/Jakarta",
    venue: "",
    address: "",
    mapsUrl: "",
    ...previous,
    id: crypto.randomUUID(),
    name: "",
    startTime: "",
    endTime: "",
    isMain: !previous,
  };
}

export function EventsForm({ action, events: savedEvents }: Props) {
  const [state, submit, isPending] = useActionState(action, {});
  const [isDirty, setIsDirty] = useState(false);
  const [events, setEvents] = useState(savedEvents);

  function change(next: EventInput[]) {
    setEvents(next);
    setIsDirty(true);
  }

  function changeEvent(id: string, values: Partial<EventInput>) {
    change(
      events.map((event) =>
        event.id === id ? { ...event, ...values } : event,
      ),
    );
  }

  function removeEvent(id: string) {
    const rest = events.filter((event) => event.id !== id);
    const hasMain = rest.some(({ isMain }) => isMain);
    change(
      rest.map((event, index) => ({
        ...event,
        isMain: hasMain ? event.isMain : index === 0,
      })),
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setIsDirty(false);
        startTransition(() => submit(events));
      }}
      className="mt-2 max-w-lg"
    >
      <ol className="divide-y divide-stone-300">
        {events.map((event, index) => {
          const field = (key: "name" | "venue" | "address" | "mapsUrl") => ({
            value: event[key],
            maxLength: eventLimits[key],
            onChange: (value: string) => changeEvent(event.id, { [key]: value }),
          });
          return (
            <li key={event.id} className="space-y-5 py-7">
              <h2 className="text-lg font-semibold">Acara {index + 1}</h2>
              <TextField
                label="Nama acara"
                placeholder={index === 0 ? "Akad Nikah" : "Resepsi"}
                isRequired
                {...field("name")}
              />
              <TextField
                label="Tanggal"
                type="date"
                isRequired
                value={event.date}
                onChange={(date) => changeEvent(event.id, { date })}
              />
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Jam mulai"
                  type="time"
                  isRequired
                  value={event.startTime}
                  onChange={(startTime) => changeEvent(event.id, { startTime })}
                />
                <TextField
                  label="Jam selesai"
                  type="time"
                  value={event.endTime}
                  onChange={(endTime) => changeEvent(event.id, { endTime })}
                />
              </div>
              <p className="-mt-3 text-sm text-stone-600">
                Jam selesai boleh kosong. Di undangan tertulis “sampai selesai”.
              </p>
              <label className="block font-medium">
                Zona waktu
                <select
                  value={event.timeZone}
                  onChange={({ target }) =>
                    changeEvent(event.id, {
                      timeZone: target.value as TimeZone,
                    })
                  }
                  className={`${inputClass} font-normal`}
                >
                  {timeZoneOptions.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <TextField
                label="Nama tempat"
                placeholder="Kebun Raya Bogor"
                {...field("venue")}
              />
              <TextField
                label="Alamat"
                isMultiline
                rows={3}
                {...field("address")}
              />
              <TextField
                label="Link Google Maps (tidak wajib)"
                placeholder="https://maps.app.goo.gl/…"
                hint="Di Google Maps, buka tempatnya, tekan Bagikan, lalu salin linknya. Kalau kosong, peta dicari dari nama tempat dan alamat."
                isPlain
                {...field("mapsUrl")}
              />
              <label className="flex min-h-11 items-center gap-3">
                <input
                  type="radio"
                  name="mainEvent"
                  checked={event.isMain}
                  onChange={() =>
                    change(
                      events.map((other) => ({
                        ...other,
                        isMain: other.id === event.id,
                      })),
                    )
                  }
                  className="size-5 shrink-0 accent-minimalis-sage"
                />
                Pakai untuk hitung mundur dan tanggal di sampul
              </label>
              <button
                type="button"
                onClick={() => removeEvent(event.id)}
                className={`${textLinkClass} text-red-800`}
              >
                Hapus<span className="sr-only"> acara {index + 1}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {events.length < eventLimits.count ? (
        <button
          type="button"
          onClick={() => change([...events, createEvent(events.at(-1))])}
          className="mt-3 mb-10 min-h-12 w-full rounded-lg border border-minimalis-sage px-5 font-semibold text-minimalis-sage sm:w-auto"
        >
          Tambah Acara
        </button>
      ) : (
        <p className="mt-3 mb-10 text-stone-600">
          Paling banyak {eventLimits.count} acara.
        </p>
      )}

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label="Simpan Perubahan"
      />
    </form>
  );
}
