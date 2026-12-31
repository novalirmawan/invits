/* eslint-disable @next/next/no-img-element -- ilustrasi yang sudah diperkecil,
   dan sebagian berbeda untuk layar sempit */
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
import { ArchFrame, ART, Carving, delay, Divider, Flowers } from "./ornaments";

export const buttonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full bg-sunda-jati px-8 font-semibold text-sunda-kertas transition duration-300 active:scale-[0.97] hover:bg-sunda-tinta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sunda-jati";
export const outlineButtonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full border border-sunda-jati px-8 font-semibold text-sunda-jati transition duration-300 active:scale-[0.97] hover:bg-sunda-jati hover:text-sunda-kertas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sunda-jati";

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h2
      data-muncul="naik"
      className="text-center font-sunda-tangan text-5xl leading-tight text-balance text-sunda-jati md:text-6xl"
    >
      {children}
      <Divider className="mt-4" />
    </h2>
  );
}

/** Bingkai gapura dengan kamboja di kedua sudut bawahnya. */
function FlowerFrame({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative ${className}`}>
      <div data-muncul="naik">
        <ArchFrame className="w-full">{children}</ArchFrame>
      </div>
      <Flowers onScroll className="-bottom-[9%] -left-[20%] w-[54%]" />
      <Flowers
        onScroll
        order={2}
        className="-right-[20%] -bottom-[9%] w-[54%] -scale-x-100"
      />
    </div>
  );
}

export function PersonProfile({ person }: { person: Person }) {
  return (
    <article className="text-center">
      <FlowerFrame className="mx-auto mb-14 w-56 md:w-64">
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
            className="font-sunda-tangan text-8xl text-sunda-jati"
          >
            {initial(person.nickname)}
          </span>
        )}
      </FlowerFrame>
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
            className="block font-sunda-tangan leading-[1.15] text-sunda-jati wrap-anywhere"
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
            className="mt-2 inline-flex min-h-11 items-center text-sunda-jati underline decoration-sunda-emas underline-offset-4 transition duration-300 wrap-anywhere hover:decoration-sunda-jati active:scale-95"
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
    <li className="relative pb-12 pl-14 last:pb-0">
      <span
        aria-hidden="true"
        data-hias=""
        className="absolute -top-1 left-0 size-10"
      >
        <img
          src={`${ART}/kamboja.webp`}
          alt=""
          width={120}
          height={113}
          className="sunda-putar h-auto w-full drop-shadow-sm"
        />
      </span>
      {item.photoUrl && (
        <FlowerFrame className="mt-3 mb-12 ml-6 w-44 md:w-52">
          <Image
            src={item.photoUrl}
            alt={`Foto ${item.title}`}
            width={400}
            height={533}
            className="size-full object-cover"
          />
        </FlowerFrame>
      )}
      <div data-muncul="naik">
        <h3 className="text-xl leading-snug font-semibold text-sunda-jati wrap-anywhere">
          {item.title}
        </h3>
        {item.date && <p className="mt-1 text-sm">{item.date}</p>}
        <p className="mt-2 whitespace-pre-line wrap-anywhere">{item.text}</p>
      </div>
    </li>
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
  const { weekday, day, monthYear } = formatDateParts(
    event.startsAt,
    event.timeZone,
  );
  return (
    <li
      data-muncul="naik"
      style={delay((index % 2) * 150)}
      className="relative flex flex-col items-center overflow-clip rounded-[2rem] border border-sunda-emas/60 bg-white px-6 pt-24 pb-8 text-center"
    >
      <Carving onScroll shape="atas" className="top-0" />
      <h3
        style={{
          fontSize: fitLongWord(
            event.name,
            10,
            `${Math.min(2.5, 34 / longestWordLength(event.name)).toFixed(2)}rem`,
          ),
        }}
        className="relative max-w-60 font-sunda-tangan leading-tight text-balance text-sunda-jati wrap-anywhere"
      >
        {event.name}
      </h3>
      <Divider className="my-5" />
      <p className="sr-only">{formatDate(event.startsAt, event.timeZone)}</p>
      <div className="relative mb-5 w-full">
        <Flowers onScroll className="top-1 -left-[16%] w-[40%]" />
        <Flowers
          onScroll
          order={1}
          className="top-1 -right-[16%] w-[40%] -scale-x-100"
        />
        <p aria-hidden="true" className="relative">
          <span className="block">{weekday}</span>
          <span className="block text-6xl leading-tight font-semibold text-sunda-jati">
            {day}
          </span>
          <span className="block">{monthYear}</span>
        </p>
      </div>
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
          className="mt-1 flex min-h-11 items-center justify-center text-sm text-sunda-jati underline underline-offset-4"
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
      className="relative overflow-clip rounded-3xl border border-sunda-emas/60 bg-white px-6 py-24 text-center"
    >
      <Flowers onScroll className="-top-3 -left-5 w-32" />
      <Flowers
        onScroll
        order={1}
        className="-right-5 -bottom-3 w-32 -scale-x-100"
      />
      <div className="relative">
        <h3 className="text-2xl font-semibold text-sunda-jati wrap-anywhere">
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
