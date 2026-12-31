/* eslint-disable @next/next/no-img-element -- ilustrasi yang sudah diperkecil,
   dan sebagian berbeda untuk layar sempit */
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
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
import { ART, Bouquet } from "./bouquet";

export const buttonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full bg-taman-bata px-8 font-semibold text-taman-kertas transition duration-300 active:scale-[0.97] hover:bg-taman-tinta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-taman-bata";
export const outlineButtonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full border border-taman-bata px-8 font-semibold text-taman-bata transition duration-300 active:scale-[0.97] hover:bg-taman-bata hover:text-taman-kertas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-taman-bata";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
export const delay = (ms: number) =>
  ({ "--tunda": `${ms}ms` }) as CSSProperties;

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h2
      data-muncul="naik"
      className="text-center font-taman-tangan text-5xl leading-tight text-balance text-taman-bata md:text-6xl"
    >
      {children}
    </h2>
  );
}

/** Pemandangan taman sebagai latar bagian, memudar ke warna kertas di atas. */
export function GardenView() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-clip">
      <picture>
        <source media="(width < 48rem)" srcSet={`${ART}/latar-sempit.webp`} />
        <img
          src={`${ART}/latar-lebar.webp`}
          alt=""
          loading="lazy"
          className="size-full object-cover object-bottom"
        />
      </picture>
      <img
        src={`${ART}/paviliun.webp`}
        alt=""
        width={800}
        height={820}
        loading="lazy"
        className="absolute bottom-[15vw] left-1/2 w-[64vw] max-w-none -translate-x-1/2 md:bottom-24 md:w-88"
      />
      <img
        src={`${ART}/kolam.webp`}
        alt=""
        width={720}
        height={220}
        loading="lazy"
        className="absolute bottom-[3vw] left-1/2 w-[58vw] max-w-none -translate-x-1/2 md:bottom-6 md:w-80"
      />
      <div className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-taman-kertas to-transparent" />
    </div>
  );
}

/** Dinding bunga selayar penuh di belakang panel penutup. */
export function FlowerWall() {
  return (
    <picture>
      <source
        media="(width < 48rem)"
        srcSet={`${ART}/lorong-satu-sempit.webp`}
      />
      <img
        src={`${ART}/lorong-satu-lebar.webp`}
        alt=""
        loading="lazy"
        className="absolute inset-0 size-full object-cover"
      />
    </picture>
  );
}

/** Bingkai lonjong bergaris emas dengan buket yang mekar di bawahnya. */
function OvalFrame({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative aspect-3/4 ${className}`}>
      <span
        aria-hidden="true"
        data-muncul="naik"
        className="absolute -inset-2.5 rounded-[50%] border border-taman-emas"
      />
      <div data-muncul="tirai" className="size-full">
        <div className="flex size-full items-center justify-center overflow-hidden rounded-[50%] border-4 border-white bg-white shadow-lg shadow-taman-bata/20">
          {children}
        </div>
      </div>
      <Bouquet
        shape="spray"
        onScroll
        startMs={500}
        className="absolute -bottom-[24%] left-1/2 w-[88%] -translate-x-1/2"
      />
    </div>
  );
}

export function PersonProfile({ person }: { person: Person }) {
  return (
    <article className="text-center">
      <OvalFrame className="mx-auto mb-14 w-56 md:w-64">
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
            className="font-taman-tangan text-8xl text-taman-bata"
          >
            {initial(person.nickname)}
          </span>
        )}
      </OvalFrame>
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
            className="block font-taman-tangan leading-[1.15] text-taman-bata wrap-anywhere"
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
            className="mt-2 inline-flex min-h-11 items-center text-taman-bata underline decoration-taman-emas underline-offset-4 transition duration-300 wrap-anywhere hover:decoration-taman-bata active:scale-95"
          >
            @{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

const STORY_FLOWERS = ["peoni", "anemon", "putih", "peoni-krem"];

export function StoryEntry({
  item,
  index,
}: {
  item: StoryItem;
  index: number;
}) {
  return (
    <li className="relative pb-12 pl-16 last:pb-0">
      <span
        aria-hidden="true"
        data-muncul="mekar"
        className="absolute top-0 left-0 size-12"
      >
        <img
          src={`${ART}/${STORY_FLOWERS[index % STORY_FLOWERS.length]}.webp`}
          alt=""
          width={240}
          height={240}
          className="bunga-mekar size-full"
        />
      </span>
      {item.photoUrl && (
        <OvalFrame className="mt-3 mb-14 ml-2 w-44 md:w-52">
          <Image
            src={item.photoUrl}
            alt={`Foto ${item.title}`}
            width={400}
            height={533}
            className="size-full object-cover"
          />
        </OvalFrame>
      )}
      <div data-muncul="naik">
        <h3 className="text-xl leading-snug font-semibold text-taman-bata wrap-anywhere">
          {item.title}
        </h3>
        {item.date && <p className="mt-1 text-sm">{item.date}</p>}
        <p className="mt-2 whitespace-pre-line wrap-anywhere">{item.text}</p>
      </div>
    </li>
  );
}

/** Sudut ranting di medali tanggal, dihitung dari atas. Sisi kiri dicerminkan. */
const TWIG_ANGLES = [22, 46, 70, 94, 118, 142];
const TWIGS = TWIG_ANGLES.flatMap((angle) => [angle, -angle]);

/** Lingkaran lonjong berisi tanggal, dikelilingi ranting dan bunga. */
function DateMedallion({ event }: { event: InvitationEvent }) {
  const { weekday, day, monthYear } = formatDateParts(
    event.startsAt,
    event.timeZone,
  );
  return (
    <div className="relative mx-auto mt-10 mb-14 aspect-4/5 w-44">
      <div aria-hidden="true" data-muncul="mekar" className="absolute inset-0">
        {TWIGS.map((angle) => {
          const radians = (angle * Math.PI) / 180;
          const lean = angle > 0 ? angle - 72 : angle + 72;
          return (
            <img
              key={angle}
              src={`${ART}/ranting.webp`}
              alt=""
              width={200}
              height={318}
              className="bunga-mekar absolute w-[22%]"
              style={
                {
                  left: `${(39 + 52 * Math.sin(radians)).toFixed(1)}%`,
                  top: `${(36 - 51 * Math.cos(radians)).toFixed(1)}%`,
                  "--putar": `${lean}deg`,
                  "--tunda": `${(180 - Math.abs(angle)) * 6}ms`,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <p className="sr-only">{formatDate(event.startsAt, event.timeZone)}</p>
      <p
        aria-hidden="true"
        className="relative flex size-full flex-col items-center justify-center rounded-[50%] border border-taman-emas bg-white pb-9 outline-4 outline-white"
      >
        <span>{weekday}</span>
        <span className="my-1 text-6xl leading-none font-semibold text-taman-bata">
          {day}
        </span>
        <span className="text-sm">{monthYear}</span>
      </p>
      <Bouquet
        shape="spray"
        onScroll
        startMs={700}
        className="absolute -bottom-[31%] left-1/2 w-[80%] -translate-x-1/2"
      />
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
      className="flex flex-col items-center rounded-[2rem] border border-taman-emas/60 bg-white px-6 pt-10 pb-8 text-center"
    >
      <h3
        style={{ fontSize: fitLongWord(event.name, 11, "2.75rem") }}
        className="max-w-72 font-taman-tangan leading-tight text-balance text-taman-bata wrap-anywhere"
      >
        {event.name}
      </h3>
      <DateMedallion event={event} />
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
          className="mt-1 flex min-h-11 items-center justify-center text-sm text-taman-bata underline underline-offset-4"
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
      className="relative overflow-clip rounded-3xl border border-taman-emas/60 bg-white px-6 pt-20 pb-20 text-center"
    >
      <Bouquet
        shape="corner"
        onScroll
        startMs={300 + index * 120}
        className="absolute -top-5 -left-5 w-32"
      />
      <Bouquet
        shape="corner"
        onScroll
        startMs={450 + index * 120}
        className="absolute -right-5 -bottom-5 w-32 -scale-100"
      />
      <div className="relative">
        <h3 className="text-2xl font-semibold text-taman-bata wrap-anywhere">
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
