import Image from "next/image";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/invitation/copy-button";
import { googleCalendarUrl } from "@/lib/calendar";
import {
  formatDate,
  formatDateParts,
  formatTimeRange,
} from "@/lib/format-date";
import {
  fitLongWord,
  initial,
  instagramUrl,
  longestWordLength,
} from "@/lib/invitation";
import type {
  GiftAccount,
  Invitation,
  InvitationEvent,
  Person,
  StoryItem,
} from "@/types/invitation";
import { delay, Flourish } from "./ornaments";

export const buttonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full bg-romansa-marun px-8 font-semibold text-romansa-gading transition duration-300 active:scale-[0.97] hover:bg-romansa-tinta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-romansa-marun";
export const outlineButtonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full border border-romansa-marun px-8 font-semibold text-romansa-marun transition duration-300 active:scale-[0.97] hover:bg-romansa-marun hover:text-romansa-gading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-romansa-marun";

export function Heading({ children }: { children: ReactNode }) {
  return (
    <div data-muncul="naik" className="text-center">
      <h2 className="font-romansa-tangan text-5xl leading-tight text-balance text-romansa-marun md:text-6xl">
        {children}
      </h2>
      <Flourish className="mx-auto mt-2 w-44" />
    </div>
  );
}

export function PersonProfile({ person }: { person: Person }) {
  return (
    <article className="text-center">
      <div
        data-muncul="naik"
        className="mx-auto mb-7 w-56 border border-romansa-emas p-2 md:w-64"
      >
        <div className="flex aspect-3/4 items-center justify-center overflow-hidden bg-romansa-krem">
          {person.photoUrl ? (
            <Image
              src={person.photoUrl}
              alt={`Foto ${person.nickname}`}
              width={400}
              height={533}
              unoptimized={person.photoUrl.endsWith(".svg")}
              className="size-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="font-romansa-tangan text-8xl text-romansa-marun"
            >
              {initial(person.nickname)}
            </span>
          )}
        </div>
      </div>
      <div data-muncul="naik" style={delay(250)}>
        <h2>
          <span
            style={{
              fontSize: fitLongWord(
                person.nickname,
                15,
                // Di tablet kolomnya sempit, jadi dibatasi juga dengan rem.
                `${Math.min(4, 41 / longestWordLength(person.nickname)).toFixed(2)}rem`,
              ),
            }}
            className="block font-romansa-tangan leading-[1.15] text-romansa-marun wrap-anywhere"
          >
            {person.nickname}
          </span>
          <span className="mx-auto mt-2 block max-w-sm text-lg font-semibold text-balance wrap-anywhere">
            {person.fullName}
          </span>
        </h2>
        <p className="mt-4 empty:hidden">{person.parentsLabel}</p>
        <p className="mx-auto max-w-xs text-balance empty:hidden">
          {person.parents}
        </p>
        {person.instagram && (
          <a
            href={instagramUrl(person.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
            className="mt-2 inline-flex min-h-11 items-center text-romansa-marun underline decoration-romansa-emas underline-offset-4 transition duration-300 wrap-anywhere hover:decoration-romansa-marun active:scale-95"
          >
            @{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

export function StoryEntry({ item }: { item: StoryItem }) {
  return (
    <li data-muncul="naik" className="text-center">
      {item.photoUrl && (
        <div className="mx-auto mb-5 w-52 border border-romansa-emas p-2">
          <Image
            src={item.photoUrl}
            alt=""
            width={400}
            height={500}
            unoptimized={item.photoUrl.endsWith(".svg")}
            className="aspect-4/5 w-full object-cover"
          />
        </div>
      )}
      <h3 className="text-xl leading-snug font-semibold text-romansa-marun wrap-anywhere">
        {item.title}
      </h3>
      {item.date && <p className="mt-1 text-sm">{item.date}</p>}
      <p className="mt-2 whitespace-pre-line wrap-anywhere">{item.text}</p>
    </li>
  );
}

function EventDate({ event }: { event: InvitationEvent }) {
  const { weekday, day, monthYear } = formatDateParts(
    event.startsAt,
    event.timeZone,
  );
  return (
    <div className="my-6 border-y border-romansa-emas px-8 py-4">
      <p className="sr-only">{formatDate(event.startsAt, event.timeZone)}</p>
      <p aria-hidden="true" className="flex flex-col items-center">
        <span>{weekday}</span>
        <span className="my-1 text-6xl leading-none font-semibold text-romansa-marun">
          {day}
        </span>
        <span>{monthYear}</span>
      </p>
    </div>
  );
}

export function EventCard({
  event,
  index,
  invitation,
  calendarPath,
}: {
  event: InvitationEvent;
  index: number;
  invitation: Invitation;
  calendarPath: string;
}) {
  return (
    <li
      data-muncul="naik"
      style={delay((index % 2) * 150)}
      className="flex flex-col items-center rounded-none border border-romansa-emas/60 bg-white px-6 pt-10 pb-8 text-center"
    >
      <h3
        style={{ fontSize: fitLongWord(event.name, 11, "2.75rem") }}
        className="max-w-72 font-romansa-tangan leading-tight text-balance text-romansa-marun wrap-anywhere"
      >
        {event.name}
      </h3>
      <EventDate event={event} />
      <p className="font-semibold">{formatTimeRange(event)}</p>
      <div className="mt-4 mb-7 max-w-full">
        <p className="font-semibold wrap-anywhere">{event.venue}</p>
        <p className="text-balance whitespace-pre-line wrap-anywhere">
          {event.address}
        </p>
      </div>
      <div className="mt-auto w-full max-w-72">
        {event.mapsUrl && (
          <a
            href={event.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka Google Maps untuk ${event.name}`}
            className={`${buttonClass} w-full`}
          >
            Buka Google Maps
          </a>
        )}
        <a
          href={googleCalendarUrl(invitation, event)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Simpan ke Kalender: ${event.name}`}
          className={`${outlineButtonClass} mt-3 w-full`}
        >
          Simpan ke Kalender
        </a>
        <a
          href={`${calendarPath}/${encodeURIComponent(event.id)}`}
          aria-label={`Pakai iPhone? Buka file kalender ${event.name}`}
          className="mt-1 flex min-h-11 items-center justify-center text-sm text-romansa-marun underline underline-offset-4"
        >
          Pakai iPhone? Buka file kalender
        </a>
      </div>
    </li>
  );
}

export function GiftCard({
  gift,
  index,
}: {
  gift: GiftAccount;
  index: number;
}) {
  const isAddress = gift.type === "address";
  return (
    <li
      data-muncul="naik"
      style={delay(index * 120)}
      className="relative overflow-clip rounded-none border border-romansa-emas/60 bg-white px-6 py-10 text-center"
    >
      <div className="relative">
        <h3 className="text-2xl font-semibold text-romansa-marun wrap-anywhere">
          {isAddress ? "Kirim kado" : gift.provider}
        </h3>
        <p
          className={`mt-3 select-all wrap-anywhere ${
            isAddress
              ? "text-balance whitespace-pre-line"
              : "text-xl font-semibold tabular-nums"
          }`}
        >
          {isAddress ? gift.address : gift.number}
        </p>
        <p className="mt-1 wrap-anywhere">a.n. {gift.holder}</p>
        <CopyButton
          text={isAddress ? gift.address : gift.number}
          label={isAddress ? "Salin Alamat" : "Salin Nomor"}
          className={`${outlineButtonClass} mt-5 bg-white`}
        />
      </div>
    </li>
  );
}
