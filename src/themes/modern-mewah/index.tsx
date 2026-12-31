import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import Image from "next/image";
import type { CSSProperties } from "react";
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
import { RisingWords } from "./rising-words";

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
const buttonClass = `efek-tekan inline-flex min-h-13 items-center justify-center bg-mewah-emas px-8 font-semibold text-mewah-obsidian transition duration-300 active:scale-[0.97] hover:bg-mewah-krem ${focusClass}`;
const outlineButtonClass = `efek-tekan inline-flex min-h-13 items-center justify-center border border-mewah-emas px-8 font-semibold text-mewah-emas transition duration-300 active:scale-[0.97] hover:bg-mewah-emas hover:text-mewah-obsidian ${focusClass}`;
const headingClass =
  "font-mewah-serif text-5xl leading-[1.05] text-balance md:text-7xl";
const containerClass = "mx-auto max-w-6xl px-5 md:px-10";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
const delay = (ms: number) => ({ "--tunda": `${ms}ms` }) as CSSProperties;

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
  const longest = longestWordLength(`${bride.nickname} &_${groom.nickname}`);
  return `min(${Math.min(23, 144 / longest).toFixed(1)}vw, 11rem)`;
}

/** Bayangan sampul: pekat dari bawah sampai tepat di atas kedua nama. */
function coverShade(fontSize: string): string {
  const shade = (percent: number) => `rgb(18 18 16 / ${percent}%)`;
  // 15rem untuk tombol dan nama tamu, lalu dua baris nama mempelai.
  const namesTop = `15rem + ${fontSize} * 1.9`;
  return [
    `linear-gradient(to top, ${shade(97)} 9rem, ${shade(80)} calc(${namesTop}), ${shade(52)} calc(${namesTop} + 3.5rem), ${shade(20)} calc(${namesTop} + 12rem))`,
    `linear-gradient(to bottom, ${shade(72)} 2rem, ${shade(35)} 7rem, ${shade(0)} 15rem)`,
  ].join(", ");
}

export function ModernMewah({
  invitation,
  calendarPath,
  rsvp,
  guestName,
  beforeCredit,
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
        buttonClassName={`${buttonClass} tombol-kilau tombol-buka mx-5 mb-8 w-[calc(100%-2.5rem)] max-w-md md:mb-12`}
        music={invitation.music}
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
                    className="sampul-film object-cover object-[50%_25%]"
                  />
                  {/* Menjaga teks tetap terbaca di atas foto yang terang, dan
                      membiarkan wajah di atas nama terlihat. */}
                  <div
                    style={{ backgroundImage: coverShade(fontSize) }}
                    className="absolute inset-0"
                  />
                </>
              )}
              <Rings
                appears="sampul"
                className={`absolute left-1/2 w-[150vw] max-w-[70rem] -translate-1/2 text-mewah-emas/45 ${invitation.coverPhotoUrl ? "top-[60%]" : "top-1/2"}`}
              />
            </div>
            <div className="relative flex w-full max-w-6xl flex-1 flex-col justify-between gap-8 px-5 pt-8 pb-6 md:px-10 md:pt-12">
              <div className="sampul-menyusul flex justify-between gap-6">
                <p>Undangan Pernikahan</p>
                {mainEvent && (
                  <p className="text-right text-balance">
                    {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                  </p>
                )}
              </div>
              <h1
                data-langsung
                style={delay(350)}
                className={invitation.coverPhotoUrl ? "mt-auto" : ""}
              >
                <CoupleNames invitation={invitation} fontSize={fontSize} />
              </h1>
              <div className="sampul-menyusul text-center" style={delay(750)}>
                <p className="text-sm">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                <p className="mt-1 font-mewah-serif text-2xl leading-snug text-mewah-emas wrap-anywhere">
                  <GuestName guestName={guestName} />
                </p>
              </div>
            </div>
          </>
        }
      >
        <Opening invitation={invitation} />

        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          className="mx-auto grid max-w-6xl gap-20 py-24 outline-none md:grid-cols-2 md:gap-10 md:px-10 md:py-40"
        >
          <PersonProfile person={bride} />
          <PersonProfile person={groom} isOffset />
        </section>

        {mainEvent && (
          <section className="relative overflow-clip bg-mewah-charcoal py-24 md:py-40">
            {invitation.coverPhotoUrl && (
              <div aria-hidden="true" className="absolute inset-0">
                <Image
                  src={invitation.coverPhotoUrl}
                  alt=""
                  fill
                  sizes="100vw"
                  className="latar-paralaks scale-125 object-cover object-[50%_25%] grayscale"
                />
                <div className="absolute inset-0 bg-mewah-obsidian/85" />
              </div>
            )}
            <div className={`${containerClass} relative`}>
              <Heading>Menghitung hari</Heading>
              <Countdown
                target={mainEvent.startsAt}
                className="mt-8 grid grid-cols-3 gap-y-8 md:grid-cols-[2fr_1fr_1fr_1fr] md:items-end [&>div:first-child]:col-span-3 md:[&>div:first-child]:col-span-1 [&>div:first-child_dd]:text-[42vw] md:[&>div:first-child_dd]:text-[13rem] [&>div:first-child_dd[data-panjang]]:text-[34vw] md:[&>div:first-child_dd[data-panjang]]:text-[10rem]"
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
            <Heading>Rangkaian acara</Heading>
            <ul className="mt-12 space-y-16 md:mt-20 md:space-y-24">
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
            <Heading>Cerita kami</Heading>
            <ol className="mt-12 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-10">
              {loveStory.map((item, index) => (
                <li key={item.id}>
                  <GoldLine className="mb-6" />
                  {item.photoUrl && (
                    <div data-muncul="tirai">
                      <div className="relative overflow-hidden">
                        <Image
                          src={item.photoUrl}
                          alt={`Foto ${item.title}`}
                          width={600}
                          height={750}
                          sizes="(min-width: 768px) 360px, 100vw"
                          className="aspect-4/5 w-full object-cover"
                        />
                        {/* Judul ditulis menumpang di kaki foto. */}
                        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-mewah-obsidian to-transparent" />
                      </div>
                    </div>
                  )}
                  <div
                    data-muncul="naik"
                    style={delay((index % 3) * 150)}
                    className={item.photoUrl ? "relative -mt-10" : ""}
                  >
                    {item.date && (
                      <p className="text-mewah-emas">{item.date}</p>
                    )}
                    <h3 className="mt-1 font-mewah-serif text-3xl italic">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-prose whitespace-pre-line">
                      {item.text}
                    </p>
                  </div>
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
            <Heading className="px-5 md:px-0">Galeri</Heading>
            <Gallery
              items={gallery}
              className="galeri-mewah mt-10 gap-1 md:mt-16 md:gap-2"
              itemClassName="focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mewah-obsidian h-full"
              imageSizes="(min-width: 768px) 560px, 100vw"
            />
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          className={`${containerClass} scroll-mt-12 pb-24 outline-none md:grid md:grid-cols-2 md:gap-16 md:pb-40`}
        >
          <Heading className="md:sticky md:top-24 md:self-start">
            Konfirmasi kehadiran
          </Heading>
          <div data-muncul="naik" style={delay(150)}>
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
              <Heading>Tanda kasih</Heading>
              <p
                data-muncul="naik"
                style={delay(150)}
                className="mt-5 max-w-md"
              >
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
          className={`${containerClass} relative overflow-clip pt-28 pb-24 md:pt-44`}
        >
          <Rings
            appears="gulir"
            className="pointer-events-none absolute top-1/2 left-1/2 w-[130vw] max-w-[60rem] -translate-1/2 text-mewah-emas/40"
          />
          <p
            data-muncul="naik"
            className="relative max-w-md text-lg whitespace-pre-line"
          >
            {invitation.closingText}
          </p>
          <div data-muncul="kata" className="relative mt-16">
            <CoupleNames invitation={invitation} fontSize={fontSize} />
          </div>
        </footer>
        {beforeCredit}
        <Credit className="text-mewah-krem" logoClassName="text-mewah-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="border-t border-mewah-krem/20 bg-mewah-charcoal/95 backdrop-blur-sm md:border"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-0 after:top-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-mewah-emas after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-mewah-emas focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mewah-emas aria-current:font-bold aria-current:text-mewah-emas"
        />
      </OpeningGate>
    </div>
  );
}

/** Dua lingkaran cincin yang saling bertaut. */
/** Pembuka selayar penuh, seperti judul film di atas foto pasangan. */
function Opening({ invitation }: { invitation: Invitation }) {
  const { bride, groom, gallery, coverPhotoUrl, openingText } = invitation;
  const mainEvent = getMainEvent(invitation);
  // Foto galeri didahulukan, karena foto sampul baru saja dilihat tamu.
  const photoUrl = gallery[0]?.url ?? coverPhotoUrl;

  return (
    <section
      className={`relative flex min-h-svh flex-col overflow-clip text-center ${photoUrl ? "justify-end" : "justify-center"}`}
    >
      <div aria-hidden="true" className="absolute inset-0">
        {photoUrl ? (
          // Menempel di layar, supaya foto tidak melar kalau teksnya panjang.
          <div
            data-muncul="film"
            className="sticky top-0 h-svh overflow-hidden"
          >
            <Image
              src={photoUrl}
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-[50%_25%]"
            />
          </div>
        ) : (
          <Rings
            appears="gulir"
            className="absolute top-1/2 left-1/2 w-[150vw] max-w-[70rem] -translate-1/2 text-mewah-emas/45"
          />
        )}
      </div>
      <div
        className={`relative px-5 pb-22 md:pb-28 ${
          photoUrl
            ? "mt-[24svh] bg-linear-to-t from-mewah-obsidian from-35% via-mewah-obsidian/80 via-75% to-transparent pt-24"
            : "pt-24"
        }`}
      >
        <GoldLine className="garis-tengah mx-auto w-20" />
        <h1
          data-muncul="kata"
          style={{
            fontSize: fitLongWord(
              `${bride.nickname} &_${groom.nickname}`,
              13.5,
              "6.5rem",
            ),
            ...delay(300),
          }}
          className="mt-5 font-mewah-serif leading-[1.05] tracking-tight wrap-anywhere"
        >
          <span className="kata inline-block">
            <span className="kata-isi inline-block">{bride.nickname}</span>
          </span>{" "}
          <span className="kata inline-block">
            <span
              className="kata-isi inline-block"
              style={{ "--urutan": 2 } as CSSProperties}
            >
              <span className="text-mewah-emas italic">&amp;</span>
              {"\u00a0"}
              {groom.nickname}
            </span>
          </span>
        </h1>
        {openingText && (
          <p
            data-muncul="kata"
            style={delay(700)}
            className="mx-auto mt-4 max-w-2xl font-mewah-serif text-lg leading-normal text-balance whitespace-pre-line md:text-2xl md:leading-relaxed"
          >
            <RisingWords text={openingText} />
          </p>
        )}
        {mainEvent && (
          <p
            data-muncul="naik"
            style={delay(1000)}
            className="mt-4 text-mewah-emas"
          >
            {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
          </p>
        )}
        <div data-muncul="naik" style={delay(1300)} className="mt-5">
          <ScrollHint className="text-mewah-krem/80" />
        </div>
      </div>
      {photoUrl && (
        <div
          aria-hidden="true"
          className="pembuka-gelap pointer-events-none absolute inset-0 bg-mewah-obsidian opacity-0"
        />
      )}
    </section>
  );
}

function Rings({
  className,
  appears,
}: {
  className: string;
  /** "sampul" langsung digambar, "gulir" saat terlihat di layar */
  appears: "sampul" | "gulir";
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      aria-hidden="true"
      data-langsung={appears === "sampul" ? "" : undefined}
      data-muncul={appears === "gulir" ? "cincin" : undefined}
      className={className}
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.6">
        <circle
          className="cincin-kiri"
          pathLength={1}
          cx="110"
          cy="100"
          r="92"
        />
        <circle
          className="cincin-kanan"
          pathLength={1}
          cx="210"
          cy="100"
          r="92"
        />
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
      <span className="kata block">
        <span className="kata-isi block">{invitation.bride.nickname}</span>
      </span>{" "}
      <span className="kata block text-right">
        <span
          className="kata-isi block"
          style={{ "--urutan": 2 } as CSSProperties}
        >
          <span className="text-mewah-emas italic">&amp;</span>
          {"\u00a0"}
          {invitation.groom.nickname}
        </span>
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
        <div
          data-muncul="tirai"
          className={`w-[88%] md:w-full ${isOffset ? "ml-auto" : ""}`}
        >
          <div className="relative overflow-hidden">
            <Image
              src={person.photoUrl}
              alt={`Foto ${person.nickname}`}
              width={800}
              height={1000}
              sizes="(min-width: 768px) 540px, 100vw"
              unoptimized={person.photoUrl.endsWith(".svg")}
              className="aspect-4/5 w-full object-cover"
            />
            {/* Nama ditulis menumpang di kaki foto. */}
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-mewah-obsidian to-transparent" />
          </div>
        </div>
      )}
      <div
        className={`relative px-5 md:px-0 ${isOffset ? "text-right md:text-left" : ""}`}
      >
        <h2
          data-muncul="kata"
          style={{
            fontSize: fitLongWord(person.fullName, 13.3, "3.25rem"),
            ...delay(350),
          }}
          className={`font-mewah-serif leading-[1.05] wrap-anywhere md:px-6 ${person.photoUrl ? "-mt-14 md:-mt-16" : ""}`}
        >
          <RisingWords text={person.fullName} />
        </h2>
        <div data-muncul="naik" style={delay(200)} className="md:px-6">
          <p className="mt-3 empty:hidden">{person.parentsLabel}</p>
          <p>{person.parents}</p>
          {person.instagram && (
            <a
              href={instagramUrl(person.instagram)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${person.nickname}: @${person.instagram}`}
              className={`mt-2 inline-flex min-h-11 items-center text-mewah-emas underline decoration-mewah-emas/50 underline-offset-4 transition duration-300 wrap-anywhere hover:decoration-mewah-emas active:scale-95 ${focusClass}`}
            >
              @{person.instagram}
            </a>
          )}
        </div>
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
    <li>
      <GoldLine className="mb-10 md:mb-14" />
      <div className="md:grid md:grid-cols-2 md:gap-10">
        <div data-muncul="kata" className="flex items-end gap-4 md:self-start">
          <p
            aria-hidden="true"
            className="font-mewah-serif text-[8rem] leading-[0.75] text-mewah-emas md:text-[13rem]"
          >
            <span className="kata block">
              <span className="kata-isi block">{date.day}</span>
            </span>
          </p>
          <p>
            <span className="sr-only">{date.day} </span>
            <span className="block">{date.weekday}</span>
            <span className="block">{date.monthYear}</span>
          </p>
        </div>
        <div data-muncul="naik" style={delay(200)} className="mt-10 md:mt-0">
          <h3 className="font-mewah-serif text-4xl md:text-5xl">
            {event.name}
          </h3>
          <p className="mt-3 text-lg text-mewah-emas">
            {formatTimeRange(event)}
          </p>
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
      </div>
    </li>
  );
}

function GiftRow({ gift }: { gift: GiftAccount }) {
  const isAddress = gift.type === "address";
  const text = isAddress ? gift.address : gift.number;
  return (
    <li
      data-muncul="naik"
      className="border-t border-mewah-obsidian/40 py-8 md:grid md:grid-cols-[1fr_2fr_auto] md:items-center md:gap-8"
    >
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
          className="efek-tekan inline-flex min-h-13 min-w-44 items-center justify-center bg-mewah-obsidian px-8 font-semibold text-mewah-krem transition duration-300 hover:bg-mewah-charcoal active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mewah-obsidian"
        />
      </div>
    </li>
  );
}

function Heading({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <h2 data-muncul="kata" className={`${headingClass} ${className}`}>
      <RisingWords text={children} />
    </h2>
  );
}

function GoldLine({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      data-muncul="garis"
      className={`block h-px bg-mewah-emas/60 ${className}`}
    />
  );
}
