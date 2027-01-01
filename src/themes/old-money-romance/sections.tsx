/* eslint-disable @next/next/no-img-element -- hiasan dan latar yang sudah
   diperkecil */
import Image from "next/image";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/invitation/copy-button";
import { Countdown } from "@/components/invitation/countdown";
import { googleCalendarUrl } from "@/lib/calendar";
import {
  formatDate,
  formatDateParts,
  formatTimeRange,
} from "@/lib/format-date";
import { fitLongWord, initial, instagramUrl } from "@/lib/invitation";
import type {
  GiftAccount,
  Invitation,
  InvitationEvent,
  Person,
} from "@/types/invitation";
import { ART, delay, Flourish } from "./ornaments";

const pressClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full px-5 text-center font-bold transition duration-300 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-romansa-marun";
export const buttonClass = `${pressClass} bg-romansa-marun text-romansa-gading hover:bg-romansa-tinta`;
export const outlineButtonClass = `${pressClass} border border-romansa-marun text-romansa-marun hover:bg-romansa-marun hover:text-romansa-gading`;

/** Gambar latar selebar ruangan. Baru diunduh saat tamu mendekat. */
export function Backdrop({
  art,
  className = "",
}: {
  art: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-clip ${className}`}
    >
      <img
        src={`${ART}/${art}.webp`}
        alt=""
        loading="lazy"
        className="ruang-latar size-full max-w-none object-cover"
      />
    </div>
  );
}

/** Sepasang tirai di kedua sudut atas ruangan. */
export function Drapes({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-clip"
    >
      {["left-0", "right-0 -scale-x-100"].map((side) => (
        <div
          key={side}
          data-muncul="gorden"
          className={`absolute top-0 ${side} ${className}`}
        >
          <div>
            <img
              src={`${ART}/tirai.webp`}
              alt=""
              loading="lazy"
              className="ruang-gorden w-[108%] max-w-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Lampu kristal yang tergantung di tengah atas dan berayun pelan. */
export function Chandelier({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`ruang-lampu pointer-events-none absolute top-0 left-1/2 ${className}`}
    >
      <img src={`${ART}/lampu.webp`} alt="" loading="lazy" className="w-full" />
    </div>
  );
}

/** Lis emas di antara dua ruangan. */
export function Cornice() {
  return <div aria-hidden="true" className="ruang-lis" />;
}

export function Title({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`font-romansa-tangan text-5xl leading-tight text-balance md:text-6xl ${className}`}
    >
      {children}
    </h2>
  );
}

/**
 * Lukisan besar yang digantung miring ke satu sisi, dengan papan beludru
 * berisi nama yang menindih sudutnya. Sisi kiri dan kanan bergantian.
 */
export function Portrait({
  person,
  isRight,
}: {
  person: Person;
  isRight?: boolean;
}) {
  return (
    <article
      data-kanan={isRight || undefined}
      className="potret relative mx-auto max-w-4xl md:flex md:items-end data-kanan:md:flex-row-reverse"
    >
      <span
        aria-hidden="true"
        className="potret-inisial font-romansa-tangan text-romansa-emas"
      >
        {initial(person.nickname)}
      </span>
      <div data-muncul="gantung" className="potret-lukisan relative">
        <svg
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="h-14 w-full"
        >
          <path
            d="M18 31L50 3L82 31"
            fill="none"
            stroke="#a8741f"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span aria-hidden="true" className="potret-paku" />
        <div className="ruang-bingkai">
          <div className="flex aspect-3/4 items-center justify-center overflow-hidden bg-romansa-malam">
            {person.photoUrl ? (
              <Image
                src={person.photoUrl}
                alt={`Foto ${person.nickname}`}
                width={500}
                height={667}
                sizes="(min-width: 768px) 352px, 70vw"
                unoptimized={person.photoUrl.endsWith(".svg")}
                className="size-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="romansa-emas font-romansa-tangan text-9xl"
              >
                {initial(person.nickname)}
              </span>
            )}
          </div>
        </div>
      </div>
      <div
        data-muncul="naik"
        style={delay(450)}
        className="potret-papan relative text-romansa-gading"
      >
        <img
          src={`${ART}/sudut.webp`}
          alt=""
          loading="lazy"
          className="potret-sudut"
        />
        <h2>
          <span
            style={{ fontSize: fitLongWord(person.nickname, 13, "4rem") }}
            className="romansa-emas block font-romansa-tangan leading-[1.1] wrap-anywhere"
          >
            {person.nickname}
          </span>
          <span className="mt-2 block text-lg leading-snug font-bold text-balance wrap-anywhere">
            {person.fullName}
          </span>
        </h2>
        <p className="mt-3 text-sm text-romansa-emas-muda empty:hidden">
          {person.parentsLabel}
        </p>
        <p className="text-balance wrap-anywhere empty:hidden">
          {person.parents}
        </p>
        {person.instagram && (
          <a
            href={instagramUrl(person.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
            className="mt-1 inline-flex min-h-11 items-center text-romansa-emas-muda underline decoration-romansa-emas underline-offset-4 transition duration-300 wrap-anywhere hover:text-white focus-visible:outline-2 focus-visible:outline-romansa-emas-muda active:scale-95"
          >
            @{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII"].concat([
  "VIII",
  "IX",
  "X",
  "XI",
]);

/** Jam saku yang tergantung dan berayun. Hitung mundurnya ada di dalam. */
export function PocketWatch({ target }: { target: string }) {
  return (
    <div data-muncul="jam" className="jam">
      <div aria-hidden="true" className="jam-rantai" />
      <div aria-hidden="true" className="jam-kenop" />
      <div className="jam-badan text-romansa-tinta">
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          {Array.from({ length: 60 }, (_, minute) => (
            <path
              key={minute}
              d={minute % 5 ? "M0 -96V-92" : "M0 -96V-89"}
              transform={`rotate(${minute * 6})`}
              stroke="#5c0c1c"
              strokeWidth={minute % 5 ? 0.6 : 1.6}
            />
          ))}
          {ROMAN.map((numeral, hour) => (
            <text
              key={numeral}
              y="-74"
              transform={`rotate(${hour * 30})`}
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#5c0c1c"
            >
              {numeral}
            </text>
          ))}
          <circle r="69" fill="none" stroke="#b98634" strokeWidth="0.8" />
          <g className="jam-jarum">
            <path d="M0 -94L-2.6 -70L0 -66L2.6 -70Z" fill="#9a6a1f" />
          </g>
        </svg>
        <div className="jam-angka">
          <Countdown
            target={target}
            className="jam-hitungan text-center"
            numberClassName="leading-tight font-bold tabular-nums text-romansa-marun"
            labelClassName="text-xs"
          />
        </div>
      </div>
    </div>
  );
}

/** Tiket: lembar tanggal dari beludru, disobek dari kartu keterangannya. */
export function EventTicket({
  event,
  invitation,
  calendarPath,
}: {
  event: InvitationEvent;
  invitation: Invitation;
  calendarPath: string;
}) {
  const { weekday, day, monthYear } = formatDateParts(
    event.startsAt,
    event.timeZone,
  );
  return (
    <li data-muncul="tiket" className="tiket">
      <div className="tiket-lembar">
        <div className="tiket-tanggal text-romansa-gading">
          <p className="sr-only">
            {formatDate(event.startsAt, event.timeZone)}
          </p>
          <p aria-hidden="true" className="flex flex-col items-center">
            <span className="text-sm">{weekday}</span>
            <span className="romansa-emas my-1 text-5xl leading-none font-bold md:text-7xl">
              {day}
            </span>
            <span className="text-sm text-balance">{monthYear}</span>
          </p>
          <img src={`${ART}/segel.webp`} alt="" loading="lazy" />
        </div>
        <div className="tiket-isi">
          <div className="min-w-0 md:flex-1">
            <h3
              style={{
                fontSize: fitLongWord(
                  event.name,
                  event.name.length > 16 ? 7.5 : 10,
                  "3rem",
                ),
              }}
              className="font-romansa-tangan leading-tight text-romansa-marun wrap-anywhere"
            >
              {event.name}
            </h3>
            <p className="mt-1 font-bold">{formatTimeRange(event)}</p>
            <p className="mt-4 font-bold wrap-anywhere">{event.venue}</p>
            <p className="text-sm leading-relaxed whitespace-pre-line wrap-anywhere">
              {event.address}
            </p>
          </div>
          <div className="mt-5 grid gap-2.5 text-sm md:mt-0 md:w-56">
            {event.mapsUrl && (
              <a
                href={event.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Buka Google Maps untuk ${event.name}`}
                className={buttonClass}
              >
                Buka Google Maps
              </a>
            )}
            <a
              href={googleCalendarUrl(invitation, event)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Simpan ke Kalender: ${event.name}`}
              className={outlineButtonClass}
            >
              Simpan ke Kalender
            </a>
            <a
              href={`${calendarPath}/${encodeURIComponent(event.id)}`}
              aria-label={`Pakai iPhone? Buka file kalender ${event.name}`}
              className="flex min-h-11 items-center justify-center text-center text-romansa-marun underline underline-offset-4"
            >
              Pakai iPhone? Buka file kalender
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

/** Amplop terbuka. Kartunya naik dari dalam saku saat tamu menggulir. */
export function GiftEnvelope({
  gift,
  index,
}: {
  gift: GiftAccount;
  index: number;
}) {
  const isAddress = gift.type === "address";
  return (
    <li
      data-muncul="surat"
      style={delay((index % 3) * 180)}
      className="surat-hadiah text-center"
    >
      <div aria-hidden="true" className="surat-tutup" />
      <div aria-hidden="true" className="surat-dalam" />
      <div className="surat-kartu">
        <h3 className="text-sm tracking-[0.12em] text-romansa-tinta wrap-anywhere">
          {isAddress ? "Kirim kado" : gift.provider}
        </h3>
        <Flourish className="mx-auto my-1 w-28" />
        <p
          className={`select-all wrap-anywhere ${
            isAddress
              ? "text-balance whitespace-pre-line"
              : "text-2xl font-bold text-romansa-marun tabular-nums"
          }`}
        >
          {isAddress ? gift.address : gift.number}
        </p>
        <p className="mt-1 wrap-anywhere">a.n. {gift.holder}</p>
      </div>
      <div className="surat-saku">
        <svg
          viewBox="0 0 320 150"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full"
        >
          <path d="M0 0L160 64L320 0V150H0Z" className="fill-romansa-marun" />
          <path d="M0 150L160 52L320 150Z" fill="#2d040c" opacity="0.28" />
          <path
            d="M0 4L160 68L320 4"
            fill="none"
            stroke="#d9ab5c"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <img
          src={`${ART}/segel.webp`}
          alt=""
          loading="lazy"
          className="surat-segel"
        />
        <CopyButton
          text={isAddress ? gift.address : gift.number}
          label={isAddress ? "Salin Alamat" : "Salin Nomor"}
          className={`${pressClass} relative min-h-11 bg-romansa-krem text-sm text-romansa-marun hover:bg-white focus-visible:outline-romansa-emas-muda`}
        />
      </div>
    </li>
  );
}
