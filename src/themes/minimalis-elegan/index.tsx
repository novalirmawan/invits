import { Gilda_Display, Mulish } from "next/font/google";
import Image from "next/image";
import { CopyButton } from "@/components/invitation/copy-button";
import { Countdown } from "@/components/invitation/countdown";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatDate, formatTimeRange } from "@/lib/format-date";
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
  StoryItem,
} from "@/types/invitation";
import type { ThemeProps } from "../types";
import { Branch } from "./branch";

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
  "inline-flex min-h-12 items-center justify-center rounded-full bg-minimalis-sage px-8 font-semibold text-minimalis-gading transition-colors hover:bg-minimalis-arang focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage";
const outlineButtonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-minimalis-sage px-8 font-semibold text-minimalis-sage transition-colors hover:bg-minimalis-sage hover:text-minimalis-gading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage";
const headingClass = "font-minimalis-serif text-4xl leading-tight md:text-5xl";
const rsvpClassNames = {
  heading: "font-minimalis-serif text-3xl",
  field:
    "rounded-sm border border-minimalis-sage/60 bg-white focus-visible:outline-2 focus-visible:outline-minimalis-sage",
  option:
    "rounded-sm border border-minimalis-sage/60 has-checked:border-minimalis-sage has-checked:bg-minimalis-sage has-checked:text-minimalis-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-minimalis-sage",
  note: "rounded-sm bg-minimalis-kabut",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-minimalis-daun",
};

export function MinimalisElegan({
  invitation,
  calendarPath,
  wishes,
  guestName,
}: ThemeProps) {
  const { bride, groom, events } = invitation;
  const mainEvent = getMainEvent(invitation);
  // Nama mengecil bila ada kata panjang, supaya hurufnya tidak terpotong.
  const longestWord = longestWordLength(`${bride.nickname} ${groom.nickname}`);
  const nameSize = `min(${(148 / longestWord).toFixed(1)}vw, clamp(3rem, 7vw, 4.5rem))`;

  return (
    <div
      className={`${serif.variable} ${sans.variable} bg-minimalis-gading font-minimalis-sans text-base leading-relaxed text-minimalis-arang`}
    >
      <OpeningGate
        coverClassName="bg-minimalis-gading"
        buttonClassName={`${buttonClass} relative mb-12`}
        musicUrl={invitation.music?.url}
        musicButtonClassName="border border-minimalis-daun bg-minimalis-gading text-minimalis-sage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage"
        cover={
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden text-minimalis-daun"
            >
              <Branch className="absolute -top-16 -right-14 w-36 rotate-[200deg] md:-top-20 md:-right-16 md:w-80" />
              <Branch className="absolute -bottom-16 -left-14 w-36 rotate-12 md:w-80" />
            </div>
            <div
              className={`relative w-full max-w-2xl px-6 pb-8 text-center ${invitation.coverPhotoUrl ? "pt-8" : "pt-20"}`}
            >
              {invitation.coverPhotoUrl && (
                <Image
                  src={invitation.coverPhotoUrl}
                  alt=""
                  width={400}
                  height={500}
                  preload
                  className="mx-auto mb-6 aspect-4/5 h-[min(26svh,20rem)] w-auto rounded-t-full object-cover"
                />
              )}
              <p>Undangan Pernikahan</p>
              <h1
                style={{ fontSize: nameSize }}
                className="mt-5 font-minimalis-serif leading-[1.1] wrap-anywhere"
              >
                {bride.nickname}
                <span className="block text-3xl text-minimalis-sage md:text-4xl">
                  &amp;
                </span>
                {groom.nickname}
              </h1>
              {mainEvent && (
                <p className="mt-5">
                  {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                </p>
              )}
              <p className="mt-12 text-sm">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <p className="mt-1 font-minimalis-serif text-2xl leading-snug wrap-anywhere">
                <GuestName guestName={guestName} />
              </p>
            </div>
          </>
        }
      >
        <section className="mx-auto max-w-2xl px-6 py-24 text-center md:py-32">
          <h1 className={headingClass}>
            {bride.nickname} &amp; {groom.nickname}
          </h1>
          <p className="mx-auto mt-6 max-w-md text-lg text-balance whitespace-pre-line empty:hidden">
            {invitation.openingText}
          </p>
        </section>

        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          className="mx-auto scroll-mt-12 outline-none grid max-w-4xl gap-16 px-6 pb-24 md:grid-cols-2 md:gap-12 md:pb-32"
        >
          <PersonProfile person={bride} />
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="mx-auto max-w-xl px-6 pb-24 md:pb-32">
            <h2 className={`${headingClass} text-center`}>Kisah kami</h2>
            <ol className="mt-12 ml-2 border-l border-minimalis-daun">
              {invitation.loveStory.map((item) => (
                <StoryEntry key={item.id} item={item} />
              ))}
            </ol>
          </section>
        )}

        {mainEvent && (
          <section className="bg-minimalis-kabut px-6 py-20 text-center md:py-28">
            <h2 className={headingClass}>Menuju hari bahagia</h2>
            <p className="mt-3 mb-10">
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
            <Countdown
              target={mainEvent.startsAt}
              className="mx-auto grid max-w-md grid-cols-4 divide-x divide-minimalis-daun"
              numberClassName="font-minimalis-serif text-4xl tabular-nums md:text-5xl"
              labelClassName="mt-1 text-sm"
            />
          </section>
        )}

        {events.length > 0 && (
          <section
            id="acara"
            tabIndex={-1}
            className="mx-auto max-w-3xl px-6 py-24 outline-none md:py-32"
          >
            <h2 className={`${headingClass} text-center`}>
              Waktu &amp; tempat
            </h2>
            <ul className="mt-10">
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

        {invitation.gallery.length > 0 && (
          <section
            id="galeri"
            tabIndex={-1}
            className="mx-auto max-w-4xl scroll-mt-12 px-6 outline-none pb-24 md:pb-32"
          >
            <h2 className={`${headingClass} text-center`}>Galeri</h2>
            <Gallery
              items={invitation.gallery}
              className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
              itemClassName="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-minimalis-sage"
            />
          </section>
        )}

        {wishes && (
          <section
            id="rsvp"
            tabIndex={-1}
            className="mx-auto max-w-xl scroll-mt-12 px-6 pb-24 outline-none md:pb-32"
          >
            <h2 className={`${headingClass} text-center`}>Konfirmasi kehadiran</h2>
            <Rsvp
              guestName={guestName}
              initialWishes={wishes}
              classNames={rsvpClassNames}
            />
          </section>
        )}

        {invitation.gifts.length > 0 && (
          <section
            id="hadiah"
            tabIndex={-1}
            className="mb-20 bg-minimalis-kabut px-6 py-20 outline-none md:mb-28 md:py-28"
          >
            <h2 className={`${headingClass} text-center`}>Amplop digital</h2>
            <p className="mx-auto mt-4 max-w-md text-center text-balance">
              Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda kasih,
              silakan melalui pilihan berikut.
            </p>
            <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-4 *:w-full *:max-w-sm md:gap-5 md:*:w-72">
              {invitation.gifts.map((gift) => (
                <GiftCard key={gift.id} gift={gift} />
              ))}
            </ul>
          </section>
        )}

        <footer className="relative overflow-hidden px-6 pt-8 pb-44 text-center">
          <Branch className="pointer-events-none absolute -bottom-24 -left-16 hidden w-48 rotate-12 text-minimalis-daun md:block" />
          <div className="relative">
            <p className="mx-auto max-w-md text-balance whitespace-pre-line">
              {invitation.closingText}
            </p>
            <p className="mt-8 font-minimalis-serif text-3xl">
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>

        <SectionNav
          sections={getSections(invitation, wishes !== null)}
          className="border-t border-minimalis-daun bg-minimalis-gading md:rounded-full md:border md:px-4"
          itemClassName="border-t-2 border-transparent transition-colors hover:text-minimalis-sage focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-minimalis-sage aria-current:border-minimalis-sage aria-current:font-bold aria-current:text-minimalis-sage"
        />
      </OpeningGate>
    </div>
  );
}

function PersonProfile({ person }: { person: Person }) {
  return (
    <article className="text-center">
      {person.photoUrl && (
        <Image
          src={person.photoUrl}
          alt={`Foto ${person.nickname}`}
          width={400}
          height={500}
          unoptimized={person.photoUrl.endsWith(".svg")}
          className="mx-auto aspect-4/5 w-56 rounded-t-full object-cover md:w-64"
        />
      )}
      <h2 className="mt-6 font-minimalis-serif text-3xl leading-tight">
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
          className="mt-2 inline-flex min-h-11 items-center text-minimalis-sage underline underline-offset-4 wrap-anywhere"
        >
          @{person.instagram}
        </a>
      )}
    </article>
  );
}

function StoryEntry({ item }: { item: StoryItem }) {
  return (
    <li className="relative pb-12 pl-8 last:pb-0">
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="absolute top-1.5 -left-3 size-6 bg-minimalis-gading text-minimalis-sage"
      >
        <path d="M4 20C3 9 9 3 20 4C21 15 15 21 4 20Z" fill="currentColor" />
      </svg>
      <h3 className="font-minimalis-serif text-2xl">{item.title}</h3>
      {item.date && <p className="text-sm">{item.date}</p>}
      <p className="mt-2 whitespace-pre-line">{item.text}</p>
    </li>
  );
}

function GiftCard({ gift }: { gift: GiftAccount }) {
  const isAddress = gift.type === "address";
  return (
    <li className="rounded-sm bg-minimalis-gading px-6 py-8 text-center">
      <h3 className="font-minimalis-serif text-2xl">
        {isAddress ? "Kirim kado" : gift.provider}
      </h3>
      <p
        className={`mt-3 select-all wrap-anywhere ${
          isAddress ? "text-balance whitespace-pre-line" : "text-xl font-semibold tabular-nums"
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
    </li>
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
  return (
    <li className="border-t border-minimalis-daun py-10 last:border-b md:grid md:grid-cols-2 md:gap-8">
      <div>
        <h3 className="font-minimalis-serif text-3xl">{event.name}</h3>
        <p className="mt-3">{formatDate(event.startsAt, event.timeZone)}</p>
        <p>{formatTimeRange(event)}</p>
      </div>
      <div className="mt-5 md:mt-0">
        <p className="font-semibold">{event.venue}</p>
        <p className="whitespace-pre-line">{event.address}</p>
        {event.mapsUrl && (
          <a
            href={event.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka Google Maps untuk ${event.name}`}
            className={`${buttonClass} mt-6 w-full max-w-72`}
          >
            Buka Google Maps
          </a>
        )}
        <a
          href={googleCalendarUrl(invitation, event)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Simpan ke Kalender: ${event.name}`}
          className={`${outlineButtonClass} mt-3 w-full max-w-72`}
        >
          Simpan ke Kalender
        </a>
        <a
          href={`${calendarPath}/${encodeURIComponent(event.id)}`}
          aria-label={`Pakai iPhone? Buka file kalender ${event.name}`}
          className="mt-1 flex min-h-11 w-full max-w-72 items-center justify-center text-sm text-minimalis-sage underline underline-offset-4"
        >
          Pakai iPhone? Buka file kalender
        </a>
      </div>
    </li>
  );
}
