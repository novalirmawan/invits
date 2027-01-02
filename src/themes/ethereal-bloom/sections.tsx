/* eslint-disable @next/next/no-img-element -- hiasan yang sudah diperkecil */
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
import { ART, Butterfly, delay, Flourish, Flowers } from "./ornaments";

export const buttonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full bg-mekar-anggur px-8 font-semibold text-mekar-gading transition duration-300 active:scale-[0.97] hover:bg-mekar-tinta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mekar-anggur";
export const outlineButtonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full border border-mekar-anggur px-8 font-semibold text-mekar-anggur transition duration-300 active:scale-[0.97] hover:bg-mekar-anggur hover:text-mekar-gading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mekar-anggur";

export function Heading({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-muncul="naik" className={`senja-judul text-center ${className}`}>
      <h2 className="font-mekar-nama text-[2.6rem] leading-tight text-balance md:text-6xl">
        {children}
      </h2>
      <Flourish className="mx-auto mt-2 w-36" />
    </div>
  );
}

/** Mempelai di dalam gapura emas, dengan bunga yang merekah di kakinya. */
export function PersonProfile({
  person,
  isRight,
}: {
  person: Person;
  isRight?: boolean;
}) {
  return (
    <article data-kanan={isRight || undefined} className="senja-orang">
      <div data-muncul="gapura" className="senja-gapura">
        <div className="senja-wajah">
          {person.photoUrl ? (
            <Image
              src={person.photoUrl}
              alt={`Foto ${person.nickname}`}
              width={500}
              height={760}
              sizes="(min-width: 768px) 320px, 70vw"
              unoptimized={person.photoUrl.endsWith(".svg")}
              className="size-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="senja-inisial font-mekar-nama text-mekar-anggur"
            >
              {initial(person.nickname)}
            </span>
          )}
        </div>
        <img
          src={`${ART}/gapura.webp`}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full max-w-none"
        />
        <Flowers
          name={isRight ? "bunga-kanan-bawah" : "bunga-kiri-bawah"}
          className="senja-bunga senja-bunga-besar"
          startMs={450}
          isLazy
        />
        <Flowers
          name={isRight ? "bunga-kiri-bawah" : "bunga-kanan-bawah"}
          className="senja-bunga senja-bunga-kecil"
          startMs={700}
          isLazy
        />
        <Flowers
          name={isRight ? "bunga-kiri-atas" : "bunga-kanan-atas"}
          className="senja-bunga senja-bunga-atas"
          startMs={300}
          isLazy
        />
        <Butterfly
          className="senja-kupu-gapura"
          from={isRight ? "-60vw, -6rem" : "50vw, -8rem"}
          tilt={isRight ? -18 : 18}
          startMs={900}
        />
      </div>
      <div data-muncul="naik" style={delay(250)} className="senja-nama">
        <h2>
          <span
            style={{
              fontSize: fitLongWord(
                person.nickname,
                13,
                // Di tablet kolomnya sempit, jadi dibatasi juga dengan rem.
                `${Math.min(4.25, 41 / longestWordLength(person.nickname)).toFixed(2)}rem`,
              ),
            }}
            className="block font-mekar-nama leading-[1.15] wrap-anywhere"
          >
            {person.nickname}
          </span>
          <span className="mx-auto mt-1 block max-w-sm text-lg leading-snug font-semibold text-balance wrap-anywhere">
            {person.fullName}
          </span>
        </h2>
        <p className="mt-3 text-sm empty:hidden">{person.parentsLabel}</p>
        <p className="mx-auto max-w-xs text-balance wrap-anywhere empty:hidden">
          {person.parents}
        </p>
        {person.instagram && (
          <a
            href={instagramUrl(person.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
            className="mt-1 inline-flex min-h-11 items-center underline decoration-mekar-emas underline-offset-4 transition duration-300 wrap-anywhere hover:decoration-mekar-anggur active:scale-95"
          >
            @{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

/** Satu kuntum di tangkai emas. Kupu-kupunya pindah ke cerita berikutnya. */
export function StoryEntry({ item }: { item: StoryItem }) {
  return (
    <li className="senja-cerita">
      <svg
        viewBox="0 0 40 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        data-muncul="tangkai"
        className="senja-tangkai"
      >
        <path d="M20 0C38 18 2 42 20 60S38 88 20 100" />
      </svg>
      <span
        aria-hidden="true"
        data-muncul="kuncup"
        className="senja-kuntum"
        style={delay(300)}
      >
        <img src={`${ART}/kuntum.webp`} alt="" loading="lazy" />
      </span>
      <Butterfly
        className="senja-kupu-cerita"
        from="1rem, -60vh"
        tilt={-24}
        startMs={500}
      />
      <div data-muncul="naik" style={delay(150)} className="senja-isi-cerita">
        {item.photoUrl && (
          <div className="senja-foto-cerita">
            <Image
              src={item.photoUrl}
              alt=""
              width={500}
              height={625}
              sizes="(min-width: 768px) 320px, 65vw"
              unoptimized={item.photoUrl.endsWith(".svg")}
            />
          </div>
        )}
        <h3 className="text-xl leading-snug font-semibold text-mekar-anggur wrap-anywhere">
          {item.title}
        </h3>
        {item.date && <p className="text-sm text-mekar-anggur">{item.date}</p>}
        <p className="mt-2 whitespace-pre-line wrap-anywhere">{item.text}</p>
      </div>
    </li>
  );
}

function EventDate({ event }: { event: InvitationEvent }) {
  const { weekday, day, monthYear } = formatDateParts(
    event.startsAt,
    event.timeZone,
  );
  return (
    <div className="my-6 w-full">
      <p className="sr-only">{formatDate(event.startsAt, event.timeZone)}</p>
      <p
        aria-hidden="true"
        className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 leading-tight font-semibold"
      >
        <span className="text-right">{weekday}</span>
        <span className="senja-tanggal">{day}</span>
        <span className="text-left">{monthYear}</span>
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
      data-muncul="sayap"
      style={delay((index % 2) * 200)}
      className="senja-undangan"
    >
      <div className="senja-kartu">
        <Flowers
          name="sampul-kiri-atas"
          className="senja-sudut senja-sudut-atas"
          isLazy
        />
        <Flowers
          name="sampul-kanan-bawah"
          className="senja-sudut senja-sudut-bawah"
          isLazy
        />
        <h3
          style={{ fontSize: fitLongWord(event.name, 11, "2.75rem") }}
          className="max-w-64 font-mekar-nama leading-tight text-balance text-mekar-anggur wrap-anywhere"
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
            className="mt-1 flex min-h-11 items-center justify-center text-sm text-mekar-anggur underline underline-offset-4"
          >
            Pakai iPhone? Buka file kalender
          </a>
        </div>
      </div>
      <span aria-hidden="true" className="senja-sayap" />
      <span aria-hidden="true" className="senja-sayap senja-sayap-kanan" />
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
      data-muncul="amplop"
      style={delay((index % 3) * 150)}
      className="senja-amplop"
    >
      <span aria-hidden="true" className="senja-amplop-belakang" />
      <span aria-hidden="true" className="senja-amplop-tutup" />
      <div className="senja-amplop-kartu">
        <h3 className="text-2xl font-semibold text-mekar-anggur wrap-anywhere">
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
      <svg
        viewBox="0 0 320 130"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="senja-amplop-saku"
      >
        <path d="M0 0L160 82L320 0V118Q320 130 308 130H12Q0 130 0 118Z" />
        <path d="M2 128L132 67M318 128L188 67" />
      </svg>
      <span aria-hidden="true" className="senja-segel">
        <img src={`${ART}/kuntum.webp`} alt="" loading="lazy" />
      </span>
    </li>
  );
}

/** Setelah jawaban terkirim, seekor kupu-kupu membawa suratnya pergi. */
export function LetterFlight() {
  return (
    <span aria-hidden="true" className="senja-pos">
      <span className="senja-kupu">
        <span>
          <i />
          <i />
        </span>
      </span>
      <svg viewBox="0 0 48 34">
        <rect x="1" y="1" width="46" height="32" rx="3" />
        <path d="M2 3L24 20L46 3" />
      </svg>
    </span>
  );
}
