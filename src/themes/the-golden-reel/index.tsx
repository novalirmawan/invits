import { Allura, Crimson_Pro } from "next/font/google";
import Image from "next/image";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate, formatDateParts } from "@/lib/format-date";
import { getMainEvent, getSections, longestWordLength } from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { CinemaScene } from "./cinema-scene";
import { Cover } from "./cover";
import { CalendarMark, Clapper, delay, Flourish } from "./ornaments";
import { getFilmPhotos } from "./photos";
import {
  buttonClass,
  EventCard,
  GiftCard,
  Heading,
  outlineButtonClass,
  PersonProfile,
  StoryEntry,
} from "./sections";

const script = Allura({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-rol-tangan",
});
// Nama tamu di sampul. Tidak diunduh lebih dulu, supaya sampulnya cepat.
const serifItalic = Crimson_Pro({
  subsets: ["latin"],
  weight: "700",
  style: "italic",
  preload: false,
  variable: "--huruf-rol-miring",
});

const serif = Crimson_Pro({
  subsets: ["latin"],
  variable: "--huruf-rol-serif",
});

const rsvpClassNames = {
  heading: "font-rol-tangan text-4xl text-rol-cokelat",
  field:
    "rounded-xl border border-rol-cokelat/60 bg-white focus-visible:outline-2 focus-visible:outline-rol-cokelat",
  option:
    "rounded-xl border border-rol-cokelat/60 bg-white has-checked:border-rol-cokelat has-checked:bg-rol-cokelat has-checked:text-rol-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rol-cokelat",
  note: "rounded-xl bg-rol-krem",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-rol-emas/50",
  check: "bg-rol-krem text-rol-cokelat",
};

export function TheGoldenReel({
  invitation,
  calendarPath,
  rsvp,
  guestName,
  beforeCredit,
}: ThemeProps) {
  const { bride, groom, events } = invitation;
  const mainEvent = getMainEvent(invitation);
  const names = `${bride.nickname} ${groom.nickname}`;
  // Nama mengecil bila ada kata panjang atau layarnya pendek.
  const longestWord = longestWordLength(names);
  const nameWidth = `${Math.max(8.5, Math.min(14, 184 / (names.length + 2))).toFixed(1)}vw, ${(125 / longestWord).toFixed(1)}vw`;
  const coverSize = `min(calc(min(${nameWidth}) * 0.76), 7cqh, 4.25rem)`;
  const nameSize = `min(calc(min(${nameWidth}) * 0.88), 8svh, 4.5rem)`;
  const photos = getFilmPhotos(invitation);
  const date =
    mainEvent && formatDateParts(mainEvent.startsAt, mainEvent.timeZone);

  const scene = {
    photos,
    date: date && (
      <div className="bioskop-masuk" style={delay(3500)}>
        <p className="text-[min(1.25rem,5.2vw)] leading-tight font-semibold md:text-3xl">
          {date.weekday},
          <br />
          {date.day} {date.monthYear}
        </p>
        <Flourish className="mx-auto mt-3 w-32 md:w-44" />
      </div>
    ),
    children: (
      <>
        {invitation.openingText && (
          <>
            <div className="bioskop-masuk" style={delay(2700)}>
              <Flourish className="mx-auto w-32 md:w-44" />
            </div>
            <p
              className="bioskop-masuk mt-2 max-w-lg text-lg leading-snug text-balance whitespace-pre-line wrap-anywhere md:text-xl"
              style={delay(2850)}
            >
              {invitation.openingText}
            </p>
          </>
        )}
        <h1
          style={{ fontSize: nameSize, ...delay(3050) }}
          className="bioskop-masuk mt-3 max-w-full font-rol-tangan leading-[1.1] text-balance text-rol-cokelat wrap-anywhere"
        >
          {bride.nickname} &amp; {groom.nickname}
        </h1>
        <div
          className="bioskop-masuk mt-1 text-rol-cokelat"
          style={delay(3250)}
        >
          <Clapper />
        </div>
      </>
    ),
  };

  return (
    <div
      data-tema="the-golden-reel"
      className={`${script.variable} ${serif.variable} ${serifItalic.variable} bg-rol-gading font-rol-serif text-base leading-relaxed text-rol-tinta`}
    >
      <OpeningGate
        coverClassName="rol-sampul bg-rol-malam"
        // Sampul memudar setelah fotonya memenuhi layar.
        coverOpenClassName="opacity-0 duration-300 delay-1750"
        buttonClassName="rol-tombol efek-tekan sampul-masuk tombol-buka z-20 relative mt-2 mb-5 inline-flex min-h-9 after:absolute after:-inset-1.5 after:content-[''] shrink-0 items-center justify-center gap-2.5 rounded-lg px-5 text-[0.9rem] font-semibold text-rol-gading transition duration-300 [--tunda:900ms] hover:brightness-125 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rol-cokelat"
        music={invitation.music}
        musicButtonClassName="border border-rol-emas bg-rol-malam text-rol-emas-muda focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rol-emas"
        cover={
          <Cover
            photoUrl={invitation.coverPhotoUrl}
            photoAlt={`Foto ${bride.nickname} dan ${groom.nickname}`}
            prints={photos.slice(0, 2)}
            scene={<CinemaScene {...scene} isPrint />}
            guest={
              <div className="sampul-masuk" style={delay(700)}>
                <p className="flex items-center justify-center gap-2.5 before:h-px before:w-12 before:bg-current after:h-px after:w-12 after:bg-current">
                  Kepada Yth.
                </p>
                <p className="sampul-tamu mx-auto max-w-[min(18rem,74vw)] text-balance wrap-anywhere">
                  <GuestName
                    guestName={guestName}
                    longClassName="block text-[0.68em] leading-tight"
                  />
                </p>
                <Flourish className="mx-auto mt-1 w-20" />
              </div>
            }
          >
            <div className="sampul-masuk" style={delay(200)}>
              <Flourish className="mx-auto w-28 md:w-36" />
              <p lang="en" className="mt-1 text-lg md:text-xl">
                The Wedding of
              </p>
            </div>
            <h1
              style={{ fontSize: coverSize, ...delay(350) }}
              className="sampul-masuk sampul-nama mt-[1cqh] font-rol-tangan leading-[1.1] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </h1>
            {mainEvent && (
              <div className="sampul-masuk mt-[1cqh]" style={delay(500)}>
                <p className="font-medium md:text-lg">
                  {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                </p>
                <CalendarMark className="mt-[0.6cqh]" />
              </div>
            )}
          </Cover>
        }
      >
        <CinemaScene {...scene} />

        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          className="mx-auto grid max-w-5xl gap-10 px-6 pt-24 pb-24 outline-none md:grid-cols-[1fr_auto_1fr] md:gap-8 md:pb-36"
        >
          <PersonProfile person={bride} />
          <p
            aria-hidden="true"
            data-muncul="naik"
            className="text-center font-rol-tangan text-7xl leading-none text-rol-emas md:self-center md:text-8xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-rol-krem px-6 py-24 md:py-32">
            <div className="relative mx-auto max-w-xl">
              <Heading>Kisah kami</Heading>
              <ol className="mt-12 grid gap-14">
                {invitation.loveStory.map((item) => (
                  <StoryEntry key={item.id} item={item} />
                ))}
              </ol>
            </div>
          </section>
        )}

        {mainEvent && (
          <section className="relative overflow-clip px-6 pt-24 pb-8 text-center md:pt-32">
            <div className="relative">
              <Heading>Menuju hari bahagia</Heading>
              <p
                data-muncul="naik"
                style={delay(100)}
                className="mt-3 mb-8 font-bold"
              >
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
              <Countdown
                target={mainEvent.startsAt}
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:py-4 *:items-center *:justify-center *:border *:border-rol-emas *:bg-white/95 md:gap-4"
                numberClassName="text-3xl leading-tight font-bold tabular-nums text-rol-cokelat data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
                labelClassName="text-sm"
              />
            </div>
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
            className="relative overflow-clip bg-rol-krem px-4 py-24 outline-none md:px-6 md:py-32"
          >
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full border border-rol-emas p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rol-cokelat"
              />
            </div>
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          className="mx-auto max-w-xl px-6 py-24 outline-none md:py-32"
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
            className="bg-rol-krem px-6 py-24 outline-none md:py-32"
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
            <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-5 *:w-full *:max-w-sm md:*:w-80">
              {invitation.gifts.map((gift, index) => (
                <GiftCard key={gift.id} gift={gift} index={index} />
              ))}
            </ul>
          </section>
        )}

        <footer className="bg-rol-cokelat px-6 py-24 text-center text-rol-gading md:py-32">
          <div data-muncul="naik">
            {invitation.coverPhotoUrl && (
              <div className="mx-auto mb-10 w-56 border border-rol-emas-muda p-2 md:w-72">
                <Image
                  src={invitation.coverPhotoUrl}
                  alt={`Foto ${bride.nickname} dan ${groom.nickname}`}
                  width={600}
                  height={800}
                  sizes="288px"
                  className="aspect-3/4 w-full object-cover"
                />
              </div>
            )}
            <p className="mx-auto max-w-md text-balance whitespace-pre-line wrap-anywhere">
              {invitation.closingText}
            </p>
            <Flourish className="mx-auto mt-6 w-48" />
            <p
              style={{ fontSize: nameSize }}
              className="mt-4 font-rol-tangan leading-[1.15] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-rol-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="rol-menu text-rol-emas-muda md:rounded-full md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-rol-emas-muda after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-rol-emas-muda aria-current:font-bold aria-current:text-white"
        />
      </OpeningGate>
    </div>
  );
}
