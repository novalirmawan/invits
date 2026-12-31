import { Gilda_Display, Mulish } from "next/font/google";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { CopyButton } from "@/components/invitation/copy-button";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { ScrollHint } from "@/components/invitation/scroll-hint";
import { SectionNav } from "@/components/invitation/section-nav";
import { googleCalendarUrl } from "@/lib/calendar";
import {
  formatDate,
  formatDateParts,
  formatTimeRange,
} from "@/lib/format-date";
import {
  fitLongWord,
  getMainEvent,
  getSections,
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
import type { ThemeProps } from "../types";
import { Branch } from "./branch";
import { Wreath } from "./wreath";

const serif = Gilda_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-minimalis-serif",
});
const sans = Mulish({
  subsets: ["latin"],
  variable: "--huruf-minimalis-sans",
});

const buttonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full bg-minimalis-sage px-8 font-semibold text-minimalis-gading transition duration-300 active:scale-[0.97] hover:bg-minimalis-arang focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage";
const outlineButtonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full border border-minimalis-sage px-8 font-semibold text-minimalis-sage transition duration-300 active:scale-[0.97] hover:bg-minimalis-sage hover:text-minimalis-gading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage";
const headingClass =
  "font-minimalis-serif text-4xl leading-tight text-balance md:text-5xl";
/** Pita hijau lembut dengan tepi atas dan bawah melengkung */
const bandClass =
  "bg-minimalis-kabut px-6 py-24 [border-radius:50%/2.5rem] md:py-32 md:[border-radius:50%/5rem]";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
const delay = (ms: number) => ({ "--tunda": `${ms}ms` }) as CSSProperties;

const rsvpClassNames = {
  heading: "font-minimalis-serif text-3xl",
  field:
    "rounded-xl border border-minimalis-sage/60 bg-white focus-visible:outline-2 focus-visible:outline-minimalis-sage",
  option:
    "rounded-xl border border-minimalis-sage/60 has-checked:border-minimalis-sage has-checked:bg-minimalis-sage has-checked:text-minimalis-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-minimalis-sage",
  note: "rounded-xl bg-minimalis-kabut",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-minimalis-daun",
  check: "bg-minimalis-kabut text-minimalis-sage",
};

export function MinimalisElegan({
  invitation,
  calendarPath,
  rsvp,
  guestName,
  beforeCredit,
}: ThemeProps) {
  const { bride, groom, events } = invitation;
  const mainEvent = getMainEvent(invitation);
  // Nama mengecil bila ada kata panjang, supaya hurufnya tidak terpotong.
  const longestWord = longestWordLength(`${bride.nickname} ${groom.nickname}`);
  const nameSize = `min(${(138 / longestWord).toFixed(1)}vw, clamp(3rem, 7vw, 4.5rem))`;
  const closingNameSize = fitLongWord(
    `${bride.nickname} ${groom.nickname}`,
    10,
    "3rem",
  );

  return (
    <div
      data-tema="minimalis-elegan"
      className={`${serif.variable} ${sans.variable} bg-minimalis-gading font-minimalis-sans text-base leading-relaxed text-minimalis-arang`}
    >
      <OpeningGate
        coverClassName="bg-minimalis-gading"
        coverOpenClassName="opacity-0 duration-700"
        buttonClassName={`${buttonClass} sampul-masuk tombol-buka mb-10 [--tunda:700ms]`}
        music={invitation.music}
        musicButtonClassName="border border-minimalis-daun bg-minimalis-gading text-minimalis-sage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage"
        cover={
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden text-minimalis-daun"
            >
              <div className="sampul-ranting sampul-ranting-kanan absolute -top-16 -right-14 w-40 md:-top-20 md:-right-16 md:w-88">
                <div className="ranting-tertiup origin-top-right">
                  <Branch grows="sampul" className="rotate-[200deg]" />
                </div>
              </div>
              <div className="sampul-ranting sampul-ranting-kiri absolute -bottom-16 -left-14 w-40 md:w-88">
                <div className="ranting-tertiup origin-bottom-left">
                  <Branch grows="sampul" className="rotate-12" />
                </div>
              </div>
            </div>
            <div
              className={`relative w-full max-w-2xl px-6 pb-8 text-center ${invitation.coverPhotoUrl ? "pt-9" : "pt-20"}`}
            >
              {invitation.coverPhotoUrl && (
                <div className="relative mx-auto mb-[min(1.75rem,2.5svh)] aspect-4/5 h-[min(31svh-1.5*var(--bar-demo,0px),24rem)]">
                  <ArchLine />
                  <div className="sampul-foto size-full overflow-hidden rounded-t-full">
                    <Image
                      src={invitation.coverPhotoUrl}
                      alt=""
                      width={400}
                      height={500}
                      preload
                      className="size-full object-cover"
                    />
                  </div>
                </div>
              )}
              <p className="sampul-masuk" style={delay(100)}>
                Undangan Pernikahan
              </p>
              <h1
                style={{ fontSize: nameSize, ...delay(200) }}
                className="sampul-masuk mt-3 font-minimalis-serif leading-[1.1] wrap-anywhere"
              >
                {bride.nickname}
                <span className="block text-3xl text-minimalis-sage md:text-4xl">
                  &amp;
                </span>
                {groom.nickname}
              </h1>
              {mainEvent && (
                <p className="sampul-masuk mt-4" style={delay(350)}>
                  {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                </p>
              )}
              <div
                className="sampul-masuk mt-[min(2rem,2.5svh)]"
                style={delay(500)}
              >
                <p className="text-sm">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                <p className="mt-1 font-minimalis-serif text-2xl leading-snug wrap-anywhere">
                  <GuestName guestName={guestName} />
                </p>
              </div>
            </div>
          </>
        }
      >
        <section className="flex min-h-svh flex-col items-center justify-center bg-minimalis-kabut px-6 pt-12 pb-28 text-center [border-radius:0_0_50%_50%/0_0_2.5rem_2.5rem] md:pb-32 md:[border-radius:0_0_50%_50%/0_0_5rem_5rem]">
          <Wreath className="w-[min(16rem,36svh)] text-minimalis-sage md:w-[min(20rem,38svh)]">
            <p
              aria-hidden="true"
              data-muncul="naik"
              style={delay(900)}
              className="font-minimalis-serif text-5xl leading-none text-minimalis-arang md:text-6xl"
            >
              {initial(bride.nickname)}
              <span className="mx-2 text-3xl text-minimalis-sage">&amp;</span>
              {initial(groom.nickname)}
            </p>
          </Wreath>
          <h1
            data-muncul="naik"
            style={{ fontSize: closingNameSize, ...delay(500) }}
            className="mt-6 max-w-2xl font-minimalis-serif leading-tight text-balance wrap-anywhere"
          >
            {bride.nickname} &amp; {groom.nickname}
          </h1>
          <p
            data-muncul="naik"
            style={delay(700)}
            className="mt-4 max-w-md text-lg text-balance whitespace-pre-line empty:hidden"
          >
            {invitation.openingText}
          </p>
          {mainEvent && (
            <p
              data-muncul="naik"
              style={delay(900)}
              className="mt-5 flex items-center gap-3 font-semibold whitespace-nowrap text-minimalis-sage before:h-px before:w-6 before:bg-current after:h-px after:w-6 after:bg-current"
            >
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
          )}
          <div data-muncul="naik" style={delay(1200)} className="mt-8">
            <ScrollHint className="text-minimalis-sage" />
          </div>
        </section>

        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          className="mx-auto grid max-w-5xl gap-10 px-6 py-24 outline-none md:grid-cols-[1fr_auto_1fr] md:gap-8 md:py-36"
        >
          <PersonProfile person={bride} />
          <p
            aria-hidden="true"
            data-muncul="naik"
            className="text-center font-minimalis-serif text-7xl leading-none text-minimalis-daun md:self-center md:text-9xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="mx-auto max-w-xl px-6 pb-24 md:pb-32">
            <Heading>Kisah kami</Heading>
            <ol className="relative mt-12 ml-2">
              <span
                aria-hidden="true"
                className="garis-kisah absolute inset-y-0 left-0 w-px bg-minimalis-sage/50"
              />
              {invitation.loveStory.map((item) => (
                <StoryEntry key={item.id} item={item} />
              ))}
            </ol>
          </section>
        )}

        {mainEvent && (
          <section className={`${bandClass} text-center`}>
            <Heading>Menuju hari bahagia</Heading>
            <p data-muncul="naik" style={delay(100)} className="mt-3 mb-10">
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
            <Countdown
              target={mainEvent.startsAt}
              className="mx-auto grid max-w-xl grid-cols-4 divide-x divide-minimalis-daun"
              numberClassName="font-minimalis-serif text-4xl leading-tight tabular-nums md:text-7xl"
              labelClassName="mt-1 text-sm"
            />
          </section>
        )}

        {events.length > 0 && (
          <section
            id="acara"
            tabIndex={-1}
            className="mx-auto max-w-5xl px-6 py-24 outline-none md:py-36"
          >
            <Heading>Waktu &amp; tempat</Heading>
            <ul className="mt-12 flex flex-wrap justify-center gap-8 *:w-full *:max-w-sm md:gap-10">
              {events.map((event, index) => (
                <EventCard
                  key={event.id}
                  index={index}
                  event={event}
                  invitation={invitation}
                  calendarPath={calendarPath}
                />
              ))}
            </ul>
          </section>
        )}

        {invitation.gallery.length > 0 && (
          <section
            id="galeri"
            tabIndex={-1}
            className="mx-auto max-w-5xl scroll-mt-12 px-4 pb-24 outline-none md:px-6 md:pb-36"
          >
            <Heading>Galeri</Heading>
            <Gallery
              items={invitation.gallery}
              className="galeri-kisi mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
              imageSizes="(min-width: 768px) 640px, 100vw"
              itemClassName="h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage"
            />
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          className="mx-auto max-w-xl scroll-mt-12 px-6 pb-24 outline-none md:pb-32"
        >
          <Heading>Konfirmasi kehadiran</Heading>
          <div data-muncul="naik" style={delay(150)}>
            <Rsvp
              guestName={guestName}
              source={rsvp}
              classNames={rsvpClassNames}
            />
          </div>
        </section>

        {invitation.gifts.length > 0 && (
          <section
            id="hadiah"
            tabIndex={-1}
            className={`${bandClass} mb-12 outline-none md:mb-20`}
          >
            <Heading>Amplop digital</Heading>
            <p
              data-muncul="naik"
              style={delay(100)}
              className="mx-auto mt-4 max-w-md text-center text-balance"
            >
              Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda kasih,
              silakan melalui pilihan berikut.
            </p>
            <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-4 *:w-full *:max-w-sm md:gap-5 md:*:w-72">
              {invitation.gifts.map((gift, index) => (
                <GiftCard key={gift.id} gift={gift} index={index} />
              ))}
            </ul>
          </section>
        )}

        <footer className="relative overflow-clip px-6 pt-16 pb-64 text-center md:pb-40">
          <Branch
            grows="gulir"
            className="pointer-events-none absolute bottom-10 -left-12 w-36 rotate-12 text-minimalis-daun md:-bottom-16 md:w-72"
          />
          <Branch
            grows="gulir"
            className="pointer-events-none absolute -right-12 bottom-10 w-36 -scale-x-100 -rotate-12 text-minimalis-daun md:-bottom-16 md:w-72"
          />
          <div data-muncul="naik" className="relative">
            <p className="mx-auto max-w-md text-balance whitespace-pre-line">
              {invitation.closingText}
            </p>
            <p
              style={{ fontSize: closingNameSize }}
              className="mt-6 font-minimalis-serif leading-tight text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-minimalis-sage" />

        <SectionNav
          sections={getSections(invitation)}
          className="border-t border-minimalis-daun bg-minimalis-gading/95 backdrop-blur-sm md:rounded-full md:border md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-minimalis-sage after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-minimalis-sage focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-minimalis-sage aria-current:font-bold aria-current:text-minimalis-sage"
        />
      </OpeningGate>
    </div>
  );
}

function PersonProfile({ person }: { person: Person }) {
  return (
    <article className="text-center">
      {person.photoUrl && (
        <ArchPhoto
          src={person.photoUrl}
          alt={`Foto ${person.nickname}`}
          className="mx-auto mb-8 w-60 md:w-68"
        />
      )}
      <div data-muncul="naik" style={delay(250)}>
        <h2
          style={{ fontSize: fitLongWord(person.fullName, 8.3, "2.25rem") }}
          className="font-minimalis-serif leading-tight wrap-anywhere"
        >
          {person.fullName}
        </h2>
        <p className="mt-3 empty:hidden">{person.parentsLabel}</p>
        <p className="mx-auto max-w-xs empty:hidden">{person.parents}</p>
        {person.instagram && (
          <a
            href={instagramUrl(person.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
            className="mt-2 inline-flex min-h-11 items-center text-minimalis-sage underline decoration-minimalis-daun underline-offset-4 transition duration-300 wrap-anywhere hover:decoration-minimalis-sage active:scale-95"
          >
            @{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

function StoryEntry({ item }: { item: StoryItem }) {
  return (
    <li data-muncul="naik" className="relative pb-12 pl-8 last:pb-0">
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="absolute top-1.5 -left-3 size-6 bg-minimalis-gading text-minimalis-sage"
      >
        <path d="M4 20C3 9 9 3 20 4C21 15 15 21 4 20Z" fill="currentColor" />
      </svg>
      {item.photoUrl && (
        <ArchPhoto
          src={item.photoUrl}
          alt={`Foto ${item.title}`}
          className="mt-3 mb-6 w-52 md:w-60"
        />
      )}
      <h3 className="font-minimalis-serif text-2xl">{item.title}</h3>
      {item.date && <p className="text-sm">{item.date}</p>}
      <p className="mt-2 whitespace-pre-line">{item.text}</p>
    </li>
  );
}

function GiftCard({ gift, index }: { gift: GiftAccount; index: number }) {
  const isAddress = gift.type === "address";
  return (
    <li
      data-muncul="naik"
      style={delay(index * 120)}
      className="overflow-hidden rounded-2xl bg-minimalis-gading pb-8 text-center"
    >
      {/* Lipatan amplop */}
      <svg
        viewBox="0 0 300 64"
        aria-hidden="true"
        className="w-full text-minimalis-daun"
      >
        <path
          d="M0 0H300L150 52Z"
          fill="currentColor"
          fillOpacity="0.3"
          stroke="currentColor"
        />
        <circle cx="150" cy="50" r="13" className="fill-minimalis-sage" />
        <path
          d="M145 55C144.5 48 148 45 155 45.5C155.5 52 152 55.5 145 55Z"
          className="fill-minimalis-gading"
        />
      </svg>
      <div className="px-6 pt-5">
        <h3 className="font-minimalis-serif text-2xl">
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
        <p className="mt-1">a.n. {gift.holder}</p>
        <CopyButton
          text={isAddress ? gift.address : gift.number}
          label={isAddress ? "Salin Alamat" : "Salin Nomor"}
          className={`${outlineButtonClass} mt-5`}
        />
      </div>
    </li>
  );
}

/** Kartu acara berbentuk gapura, senada dengan foto mempelai. */
function EventCard({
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
      className="flex flex-col items-center rounded-t-[12rem] rounded-b-3xl border border-minimalis-daun bg-white px-6 pt-14 pb-8 text-center"
    >
      <h3 className="max-w-56 font-minimalis-serif text-3xl leading-tight wrap-anywhere">
        {event.name}
      </h3>
      <p className="sr-only">{formatDate(event.startsAt, event.timeZone)}</p>
      <p aria-hidden="true" className="mt-5">
        <span className="block">{weekday}</span>
        <span className="my-1 block font-minimalis-serif text-7xl leading-none text-minimalis-sage">
          {day}
        </span>
        <span className="block">{monthYear}</span>
      </p>
      <p className="mt-3 font-semibold">{formatTimeRange(event)}</p>
      <div className="mt-6 mb-7 border-t border-minimalis-daun pt-6">
        <p className="font-semibold">{event.venue}</p>
        <p className="text-balance whitespace-pre-line">{event.address}</p>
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
          className="mt-1 flex min-h-11 items-center justify-center text-sm text-minimalis-sage underline underline-offset-4"
        >
          Pakai iPhone? Buka file kalender
        </a>
      </div>
    </li>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 data-muncul="naik" className={`${headingClass} text-center`}>
      {children}
    </h2>
  );
}

/** Garis gapura tipis yang sedikit bergeser di belakang foto. */
/** Foto berbentuk lengkung dengan garis tipis di belakangnya. */
function ArchPhoto({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <ArchLine />
      <div data-muncul="tirai">
        <div className="overflow-hidden rounded-t-full">
          <Image
            src={src}
            alt={alt}
            width={400}
            height={500}
            unoptimized={src.endsWith(".svg")}
            className="aspect-4/5 w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}

function ArchLine() {
  return (
    <span
      aria-hidden="true"
      data-muncul="naik"
      className="absolute inset-0 translate-x-2.5 -translate-y-2.5 rounded-t-full border border-minimalis-sage/45"
    />
  );
}
