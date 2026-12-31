"use client";

import { Trash2 } from "lucide-react";
import { startTransition, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  cardClass,
  cardTitleClass,
  inputClass,
  smallButtonClass,
} from "@/components/form-styles";
import {
  type EventInput,
  eventLimits,
  timeZoneOptions,
} from "@/lib/event-input";
import type { TimeZone } from "@/types/invitation";
import { AddButton } from "./add-button";
import { LocationField } from "./location-field";
import type { StepFlow } from "@/lib/edit-steps";
import { useSaveAction } from "./use-save-action";
import { SaveBar } from "./save-bar";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, events: EventInput[]) => Promise<SaveState>;
  events: EventInput[];
  flow: StepFlow;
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

export function EventsForm({ action, events: savedEvents, flow }: Props) {
  const [state, submit, isPending] = useSaveAction(action, flow);
  const [isDirty, setIsDirty] = useState(false);
  const [events, setEvents] = useState(savedEvents);

  function change(changed: EventInput[]) {
    setEvents(changed);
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
      className="mt-6 max-w-2xl space-y-5"
    >
      <ol className="space-y-5 empty:hidden">
        {events.map((event, index) => {
          const field = (key: "name" | "venue" | "address") => ({
            value: event[key],
            maxLength: eventLimits[key],
            onChange: (value: string) =>
              changeEvent(event.id, { [key]: value }),
          });
          return (
            <li key={event.id} className={`${cardClass} space-y-5`}>
              <h2 className={cardTitleClass}>Acara {index + 1}</h2>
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
              <p className="-mt-3 text-sm text-invits-redup">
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
              <LocationField
                mapsUrl={event.mapsUrl}
                onChange={(mapsUrl) => changeEvent(event.id, { mapsUrl })}
                suggestedQuery={event.venue || event.address}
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
                  className="size-5 shrink-0 accent-invits-cokelat"
                />
                Pakai untuk hitung mundur dan tanggal di sampul
              </label>
              <button
                type="button"
                onClick={() => removeEvent(event.id)}
                className={`${smallButtonClass} text-red-800`}
              >
                <Trash2 aria-hidden className="size-4" />
                Hapus Acara {index + 1}
              </button>
            </li>
          );
        })}
      </ol>

      {events.length < eventLimits.count ? (
        <AddButton
          onClick={() => change([...events, createEvent(events.at(-1))])}
        >
          Tambah Acara
        </AddButton>
      ) : (
        <p className="text-invits-redup">
          Paling banyak {eventLimits.count} acara.
        </p>
      )}

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label="Simpan Perubahan"
        flow={flow}
      />
    </form>
  );
}
