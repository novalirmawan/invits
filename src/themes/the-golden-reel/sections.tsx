import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { CopyButton } from "@/components/invitation/copy-button";
import { Countdown } from "@/components/invitation/countdown";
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
import { delay, Flourish, Stamp } from "./ornaments";

const baseButtonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-md px-6 font-semibold transition duration-300 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4";
export const buttonClass = `${baseButtonClass} bg-rol-cokelat text-rol-gading hover:bg-rol-tinta focus-visible:outline-rol-cokelat`;
export const outlineButtonClass = `${baseButtonClass} border border-rol-cokelat text-rol-cokelat hover:bg-rol-cokelat hover:text-rol-gading focus-visible:outline-rol-cokelat`;
/** Untuk papan klaket yang gelap */
const lightButtonClass = `${baseButtonClass} bg-rol-emas-muda text-rol-tinta hover:bg-rol-gading focus-visible:outline-rol-emas-muda`;
const lightOutlineButtonClass = `${baseButtonClass} border border-rol-emas-muda text-rol-emas-muda hover:bg-rol-emas-muda hover:text-rol-tinta focus-visible:outline-rol-emas-muda`;

export function Heading({
  children,
  className = "text-rol-cokelat",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-muncul="naik" className={`relative text-center ${className}`}>
      <h2 className="font-rol-tangan text-5xl leading-tight text-balance md:text-6xl">
        {children}
      </h2>
      <Flourish className="mx-auto mt-2 w-44" />
    </div>
  );
}

/** Foto bernuansa cokelat seperti film lama. */
function OldPhoto({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  return (
    <div className="foto-lama">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 768px) 24rem, 85vw"
        unoptimized={src.endsWith(".svg")}
      />
    </div>
  );
}

/** Poster film di dalam bingkai berlampu. */
export function Poster({ person, index }: { person: Person; index: number }) {
  return (
    <article data-muncul="poster" className="poster" style={delay(index * 150)}>
      <div aria-hidden="true" className="lampu-keliling" />
      <div className="poster-kertas">
        {person.photoUrl ? (
          <OldPhoto
            src={person.photoUrl}
            alt={`Foto ${person.nickname}`}
            width={640}
            height={800}
          />
        ) : (
          <div aria-hidden="true" className="foto-lama poster-inisial">
            {initial(person.nickname)}
          </div>
        )}
        <div className="poster-teks">
          <h3>
            <span
              style={{
                fontSize: `min(5.5rem, ${Math.round(180 / longestWordLength(person.nickname))}cqi)`,
              }}
              className="poster-nama"
            >
              {person.nickname}
            </span>
            <span className="mx-auto block max-w-sm text-xl leading-snug font-bold text-balance wrap-anywhere">
              {person.fullName}
            </span>
          </h3>
          <div className="mx-auto mt-3 max-w-xs border-t border-rol-cokelat/50 pt-3">
            <p className="empty:hidden">{person.parentsLabel}</p>
            <p className="font-medium text-balance empty:hidden">
              {person.parents}
            </p>
          </div>
          {person.instagram && (
            <a
              href={instagramUrl(person.instagram)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
              className="mt-1 inline-flex min-h-11 items-center underline underline-offset-4 transition duration-300 wrap-anywhere active:scale-95"
            >
              @{person.instagram}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Satu adegan di gulungan film. Tanpa foto, bentuknya kartu judul film bisu. */
export function StoryFrame({
  item,
  number,
}: {
  item: StoryItem;
  number: number;
}) {
  return (
    <li
      data-muncul="bingkai"
      className={item.photoUrl ? "bingkai" : "bingkai bingkai-judul"}
    >
      {item.photoUrl && (
        <OldPhoto src={item.photoUrl} alt="" width={640} height={560} />
      )}
      <div className="bingkai-teks">
        <p className="ketikan text-sm text-rol-emas-muda">
          Adegan {number}
          {item.date && <> · {item.date}</>}
        </p>
        <h3 className="mt-1 text-2xl leading-snug font-semibold text-balance wrap-anywhere">
          {item.title}
        </h3>
        <p className="mt-2 whitespace-pre-line wrap-anywhere">{item.text}</p>
      </div>
    </li>
  );
}

/** Hitung mundur seperti angka pembuka di awal rol film. */
export function FilmLeader({ target }: { target: string }) {
  return (
    <div data-muncul="naik" style={delay(150)} className="pembuka-film">
      <div className="pembuka-film-isi">
        <div aria-hidden="true" className="pembuka-film-hias">
          <i />
        </div>
        <Countdown
          target={target}
          className="pembuka-film-angka"
          numberClassName="ketikan leading-none tabular-nums"
          labelClassName=""
        />
      </div>
    </div>
  );
}

/** Acara di papan klaket. Papannya menutup dengan hentakan saat terlihat. */
export function Clapperboard({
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
      data-muncul="klaket"
      style={delay((index % 2) * 200)}
      className="klaket"
    >
      <div aria-hidden="true" className="klaket-atas" />
      <div aria-hidden="true" className="klaket-tengah" />
      <div className="klaket-papan">
        <h3
          style={{ fontSize: fitLongWord(event.name, 13, "3.25rem") }}
          className="font-rol-tangan leading-tight text-balance text-rol-emas-muda wrap-anywhere"
        >
          {event.name}
        </h3>
        <div className="klaket-kisi">
          <p className="sr-only">
            {formatDate(event.startsAt, event.timeZone)}
          </p>
          <p aria-hidden="true" className="klaket-tanggal">
            <span className="ketikan">{day}</span>
            <span>
              {weekday}
              <br />
              {monthYear}
            </span>
          </p>
          <p>
            <span className="klaket-label">Waktu</span>
            <span className="font-semibold">{formatTimeRange(event)}</span>
          </p>
          <div>
            <p className="klaket-label">Tempat</p>
            <p className="font-semibold wrap-anywhere">{event.venue}</p>
            <p className="text-balance whitespace-pre-line wrap-anywhere">
              {event.address}
            </p>
          </div>
        </div>
        <div className="mt-auto grid gap-3 pt-6">
          {event.mapsUrl && (
            <a
              href={event.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buka Google Maps untuk ${event.name}`}
              className={lightButtonClass}
            >
              Buka Google Maps
            </a>
          )}
          <a
            href={googleCalendarUrl(invitation, event)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Simpan ke Kalender: ${event.name}`}
            className={lightOutlineButtonClass}
          >
            Simpan ke Kalender
          </a>
          <a
            href={`${calendarPath}/${encodeURIComponent(event.id)}`}
            aria-label={`Pakai iPhone? Buka file kalender ${event.name}`}
            className="flex min-h-11 items-center justify-center text-sm text-rol-emas-muda underline underline-offset-4"
          >
            Pakai iPhone? Buka file kalender
          </a>
        </div>
      </div>
    </li>
  );
}

/** Rekening, e-wallet, atau alamat di kartu pos lama. */
export function Postcard({
  gift,
  index,
}: {
  gift: GiftAccount;
  index: number;
}) {
  const isAddress = gift.type === "address";
  return (
    <li
      data-muncul="kartu-pos"
      style={
        {
          ...delay((index % 3) * 150),
          "--miring": `${[-1.6, 1.4, -0.9][index % 3]}deg`,
        } as CSSProperties
      }
      className="kartu-pos"
    >
      <div>
        <Stamp />
        <h3 className="max-w-[55%] text-2xl leading-tight font-semibold wrap-anywhere">
          {isAddress ? "Kirim kado" : gift.provider}
        </h3>
        <p
          className={`kartu-pos-garis select-all wrap-anywhere ${
            isAddress ? "whitespace-pre-line" : "ketikan text-xl"
          }`}
        >
          {isAddress ? gift.address : gift.number}
        </p>
        <p className="mt-2 wrap-anywhere">a.n. {gift.holder}</p>
        <CopyButton
          text={isAddress ? gift.address : gift.number}
          label={isAddress ? "Salin Alamat" : "Salin Nomor"}
          className={`${outlineButtonClass} mt-4 w-full`}
        />
      </div>
    </li>
  );
}
