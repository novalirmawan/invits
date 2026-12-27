import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import Image from "next/image";
import { CopyButton } from "@/components/invitation/copy-button";
import { Countdown } from "@/components/invitation/countdown";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { googleCalendarUrl } from "@/lib/calendar";
import {
  formatDate,
  formatDateParts,
  formatTimeRange,
} from "@/lib/format-date";
import {
  getMainEvent,
  getSections,
  instagramUrl,
  longestWordLength,
} from "@/lib/invitation";
import type {
  GiftAccount,
  Invitation,
  InvitationEvent,
  Person,
} from "@/types/invitation";
import type { ThemeProps } from "../types";

const serif = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--huruf-mewah-serif",
});
const sans = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--huruf-mewah-sans",
});

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mewah-emas";
const buttonClass = `inline-flex min-h-13 items-center justify-center bg-mewah-emas px-8 font-semibold text-mewah-obsidian transition-colors hover:bg-mewah-krem ${focusClass}`;
const outlineButtonClass = `inline-flex min-h-13 items-center justify-center border border-mewah-emas px-8 font-semibold text-mewah-emas transition-colors hover:bg-mewah-emas hover:text-mewah-obsidian ${focusClass}`;
const headingClass =
  "font-mewah-serif text-5xl leading-[1.05] text-balance md:text-7xl";
const containerClass = "mx-auto max-w-6xl px-5 md:px-10";

const rsvpClassNames = {
  heading: "font-mewah-serif text-3xl text-mewah-emas",
  field:
    "border border-mewah-krem/45 bg-mewah-charcoal focus-visible:outline-2 focus-visible:outline-mewah-emas",
  option:
    "border border-mewah-krem/45 has-checked:border-mewah-emas has-checked:bg-mewah-emas has-checked:font-semibold has-checked:text-mewah-obsidian has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mewah-emas",
  note: "bg-mewah-charcoal",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-mewah-krem/20",
  check: "bg-mewah-emas text-mewah-obsidian",
};

/** Ukuran nama raksasa mengikuti kata terpanjang agar tidak terpotong. */
function nameSize({ bride, groom }: Invitation): string {
  // Kata pertama nama kedua ditulis menempel dengan "&".
  const longest = longestWordLength(
    `${bride.nickname} &_${groom.nickname}`,
  );
  return `min(${Math.min(23, 155 / longest).toFixed(1)}vw, 11rem)`;
}

export function ModernMewah({
  invitation,
  calendarPath,
  rsvp,
  guestName,
}: ThemeProps) {
  const { bride, groom, events, loveStory, gallery, gifts } = invitation;
  const mainEvent = getMainEvent(invitation);
  const fontSize = nameSize(invitation);

  return (
    <div
      data-tema="modern-mewah"
      className={`${serif.variable} ${sans.variable} scheme-dark bg-mewah-obsidian font-mewah-sans text-base leading-relaxed text-mewah-krem`}
    >
      <OpeningGate
        coverClassName="bg-mewah-obsidian"
        buttonClassName={`${buttonClass} relative mx-5 mb-8 w-[calc(100%-2.5rem)] max-w-md md:mb-12`}
        musicUrl={invitation.music?.url}
        musicButtonClassName={`border border-mewah-emas/60 bg-mewah-charcoal text-mewah-emas ${focusClass}`}
        cover={
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              {invitation.coverPhotoUrl && (
                <>
                  <Image
                    src={invitation.coverPhotoUrl}
                    alt=""
                    fill
                    sizes="100vw"
                    preload
                    className="object-cover"
                  />
                  {/* Menjaga teks tetap terbaca di atas foto yang terang. */}
                  <div className="absolute inset-0 bg-linear-to-b from-mewah-obsidian/80 via-mewah-obsidian/65 to-mewah-obsidian/95" />
                </>
              )}
              <Rings className="absolute top-1/2 left-1/2 w-[150vw] max-w-[70rem] -translate-1/2 text-mewah-emas/35" />
            </div>
            <div className="relative flex w-full max-w-6xl flex-1 flex-col justify-between gap-12 px-5 pt-8 pb-6 md:px-10 md:pt-12">
              <div className="flex justify-between gap-6">
                <p>Undangan Pernikahan</p>
                {mainEvent && (
                  <p className="text-right text-balance">
                    {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                  </p>
                )}
              </div>
              <h1>
                <CoupleNames invitation={invitation} fontSize={fontSize} />
              </h1>
              <div className="text-center">
                <p className="text-sm">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                <p className="mt-1 font-mewah-serif text-2xl leading-snug text-mewah-emas wrap-anywhere">
                  <GuestName guestName={guestName} />
                </p>
              </div>
            </div>
          </>
        }
      >
        <section
          className={`${containerClass} ${invitation.openingText ? "py-24 md:py-40" : "pt-24"}`}
        >
          <h1 className="sr-only">
            {bride.nickname} &amp; {groom.nickname}
          </h1>
          <p className="max-w-4xl font-mewah-serif text-3xl leading-snug text-pretty whitespace-pre-line md:text-5xl md:leading-tight">
            {invitation.openingText}
          </p>
        </section>

        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          className="mx-auto grid max-w-6xl gap-20 pb-24 outline-none md:grid-cols-2 md:gap-10 md:px-10 md:pb-40"
        >
          <PersonProfile person={bride} />
          <PersonProfile person={groom} isOffset />
        </section>

        {mainEvent && (
          <section className="overflow-hidden bg-mewah-charcoal py-20 md:py-32">
            <div className={containerClass}>
              <h2 className={headingClass}>Menghitung hari</h2>
              <Countdown
                target={mainEvent.startsAt}
                className="mt-8 grid grid-cols-3 gap-y-8 md:grid-cols-[2fr_1fr_1fr_1fr] md:items-end [&>div:first-child]:col-span-3 md:[&>div:first-child]:col-span-1 [&>div:first-child_dd]:text-[42vw] md:[&>div:first-child_dd]:text-[13rem]"
                numberClassName="font-mewah-serif text-5xl leading-[0.9] text-mewah-emas tabular-nums md:text-7xl"
                labelClassName="mt-3"
              />
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section
            id="acara"
            tabIndex={-1}
            className={`${containerClass} py-24 outline-none md:py-40`}
          >
            <h2 className={headingClass}>Rangkaian acara</h2>
            <ul className="mt-14 space-y-20 md:mt-24 md:space-y-28">
              {events.map((event) => (
                <EventItem
                  key={event.id}
                  event={event}
                  invitation={invitation}
                  calendarPath={calendarPath}
                />
              ))}
            </ul>
          </section>
        )}

        {loveStory.length > 0 && (
          <section className={`${containerClass} pb-24 md:pb-40`}>
            <h2 className={headingClass}>Cerita kami</h2>
            <ol className="mt-12 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-10">
              {loveStory.map((item) => (
                <li key={item.id}>
                  {item.date && <p className="text-mewah-emas">{item.date}</p>}
                  <h3 className="mt-1 font-mewah-serif text-3xl italic">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-prose whitespace-pre-line">{item.text}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {gallery.length > 0 && (
          <section
            id="galeri"
            tabIndex={-1}
            className="mx-auto max-w-6xl scroll-mt-12 pb-24 outline-none md:px-10 md:pb-40"
          >
            <h2 className={`${headingClass} px-5 md:px-0`}>Galeri</h2>
            <Gallery
              items={gallery}
              className="mt-10 grid grid-flow-dense grid-cols-2 gap-1 md:mt-16 md:grid-cols-4 md:gap-2 [&>li:nth-child(3n+1)]:col-span-2 md:[&>li:nth-child(3n+1)]:row-span-2"
              itemClassName="focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mewah-obsidian aspect-4/5"
              imageSizes="(min-width: 768px) 560px, 100vw"
            />
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          className={`${containerClass} scroll-mt-12 pb-24 outline-none md:grid md:grid-cols-2 md:gap-16 md:pb-40`}
        >
          <h2 className={headingClass}>Konfirmasi kehadiran</h2>
          <div>
            <Rsvp
              guestName={guestName}
              source={rsvp}
              classNames={rsvpClassNames}
            />
          </div>
        </section>

        {gifts.length > 0 && (
          <section
            id="hadiah"
            tabIndex={-1}
            className="bg-mewah-emas py-20 text-mewah-obsidian outline-none md:py-32"
          >
            <div className={containerClass}>
              <h2 className={headingClass}>Tanda kasih</h2>
              <p className="mt-5 max-w-md">
                Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda
                kasih, silakan melalui pilihan berikut.
              </p>
              <ul className="mt-12 border-b border-mewah-obsidian/40">
                {gifts.map((gift) => (
                  <GiftRow key={gift.id} gift={gift} />
                ))}
              </ul>
            </div>
          </section>
        )}

        <footer
          className={`${containerClass} overflow-hidden pt-24 pb-48 md:pt-40`}
        >
          <p className="max-w-md text-lg whitespace-pre-line">{invitation.closingText}</p>
          <div className="mt-16">
            <CoupleNames invitation={invitation} fontSize={fontSize} />
          </div>
        </footer>

        <SectionNav
          sections={getSections(invitation)}
          className="border-t border-mewah-krem/20 bg-mewah-charcoal md:border"
          itemClassName="border-t-2 border-transparent transition-colors hover:text-mewah-emas focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mewah-emas aria-current:border-mewah-emas aria-current:font-bold aria-current:text-mewah-emas"
        />
      </OpeningGate>
    </div>
  );
}

/** Dua lingkaran cincin yang saling bertaut. */
function Rings({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="0.6">
        <circle cx="110" cy="100" r="92" />
        <circle cx="210" cy="100" r="92" />
      </g>
    </svg>
  );
}

function CoupleNames({
  invitation,
  fontSize,
}: {
  invitation: Invitation;
  fontSize: string;
}) {
  return (
    <span
      style={{ fontSize }}
      className="block font-mewah-serif leading-[0.95] tracking-tight wrap-anywhere"
    >
      <span className="block">{invitation.bride.nickname}</span>{" "}
      <span className="block text-right">
        <span className="text-mewah-emas italic">&amp;</span>
        {"\u00a0"}
        {invitation.groom.nickname}
      </span>
    </span>
  );
}

function PersonProfile({
  person,
  isOffset = false,
}: {
  person: Person;
  isOffset?: boolean;
}) {
  return (
    <article className={isOffset ? "md:mt-40" : ""}>
      {person.photoUrl && (
        <Image
          src={person.photoUrl}
          alt={`Foto ${person.nickname}`}
          width={800}
          height={1000}
          sizes="(min-width: 768px) 540px, 100vw"
          unoptimized={person.photoUrl.endsWith(".svg")}
          className={`aspect-4/5 w-[86%] object-cover md:w-full ${isOffset ? "ml-auto" : ""}`}
        />
      )}
      <div className={`relative px-5 md:px-0 ${isOffset ? "text-right md:text-left" : ""}`}>
        <h2 className="mt-6 font-mewah-serif text-4xl leading-tight wrap-anywhere md:text-5xl">
          {person.fullName}
        </h2>
        <p className="mt-3 empty:hidden">{person.parentsLabel}</p>
        <p>{person.parents}</p>
        {person.instagram && (
          <a
            href={instagramUrl(person.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
            className={`mt-2 inline-flex min-h-11 items-center text-mewah-emas underline underline-offset-4 wrap-anywhere ${focusClass}`}
          >
            @{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

function EventItem({
  event,
  invitation,
  calendarPath,
}: {
  event: InvitationEvent;
  invitation: Invitation;
  calendarPath: string;
}) {
  const date = formatDateParts(event.startsAt, event.timeZone);
  return (
    <li className="md:grid md:grid-cols-[1fr_1fr] md:gap-10">
      <div className="flex items-end gap-4 md:self-start">
        <p
          aria-hidden="true"
          className="font-mewah-serif text-[8rem] leading-[0.75] text-mewah-emas md:text-[13rem]"
        >
          {date.day}
        </p>
        <p>
          <span className="sr-only">{date.day} </span>
          <span className="block">{date.weekday}</span>
          <span className="block">{date.monthYear}</span>
        </p>
      </div>
      <div className="mt-10 md:mt-0">
        <h3 className="font-mewah-serif text-4xl md:text-5xl">{event.name}</h3>
        <p className="mt-3 text-lg text-mewah-emas">{formatTimeRange(event)}</p>
        <p className="mt-4 font-semibold">{event.venue}</p>
        <p className="whitespace-pre-line">{event.address}</p>
        <div className="mt-6 grid max-w-sm gap-3">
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
            className={`flex min-h-11 items-center justify-center text-sm underline underline-offset-4 ${focusClass}`}
          >
            Pakai iPhone? Buka file kalender
          </a>
        </div>
      </div>
    </li>
  );
}

function GiftRow({ gift }: { gift: GiftAccount }) {
  const isAddress = gift.type === "address";
  const text = isAddress ? gift.address : gift.number;
  return (
    <li className="border-t border-mewah-obsidian/40 py-8 md:grid md:grid-cols-[1fr_2fr_auto] md:items-center md:gap-8">
      <h3 className="font-semibold">
        {isAddress ? "Kirim kado" : gift.provider}
      </h3>
      <div>
        <p
          className={`mt-2 font-mewah-serif leading-tight select-all wrap-anywhere md:mt-0 ${
            isAddress ? "text-2xl whitespace-pre-line" : "text-4xl"
          }`}
        >
          {text}
        </p>
        <p className="mt-2">a.n. {gift.holder}</p>
      </div>
      <div className="mt-5 md:mt-0">
        <CopyButton
          text={text}
          label={isAddress ? "Salin Alamat" : "Salin Nomor"}
          className="inline-flex min-h-13 min-w-44 items-center justify-center bg-mewah-obsidian px-8 font-semibold text-mewah-krem transition-colors hover:bg-mewah-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mewah-obsidian"
        />
      </div>
    </li>
  );
}
