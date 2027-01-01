import { Allura, Courier_Prime, Crimson_Pro } from "next/font/google";
import Image from "next/image";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { ScrollWatcher } from "@/components/invitation/scroll-watcher";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate, formatDateParts } from "@/lib/format-date";
import { getMainEvent, getSections, longestWordLength } from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { CinemaScene } from "./cinema-scene";
import { Cover } from "./cover";
import {
  ART,
  Blossoms,
  CalendarMark,
  Clapper,
  delay,
  Dust,
  FilmEdge,
  Flourish,
  Reel,
  Seats,
  TornEdge,
  Typewriter,
} from "./ornaments";
import { getFilmPhotos } from "./photos";
import {
  buttonClass,
  Clapperboard,
  FilmLeader,
  Heading,
  outlineButtonClass,
  Postcard,
  Poster,
  StoryFrame,
} from "./sections";

const script = Allura({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-rol-tangan",
});
const serif = Crimson_Pro({
  subsets: ["latin"],
  variable: "--huruf-rol-serif",
});

// Huruf mesin ketik untuk angka dan keterangan kecil setelah pembuka.
const typed = Courier_Prime({
  weight: "700",
  subsets: ["latin"],
  preload: false,
  variable: "--huruf-rol-ketik",
});

// Papan klaket, foto cetak, mesin ketik, dan kartu pos.
const menuIcons = {
  acara:
    "M3.5 10.5H20.5V20H3.5ZM3.5 10.5L2.8 7.2L19.3 3.7L20 7L3.5 10.5M8.2 6.1L10.6 9M13.6 4.9L16 7.8",
  galeri:
    "M3 8L15 5L18 17L6 20ZM5.6 9.6L14 7.5L15.6 14L7.3 16.1ZM18.3 7.5L21 8.3L18.6 17",
  rsvp: "M7.5 10.5V3.5H16.5V10.5M10 6.5H14M4 10.5H20V13H4ZM5 13L3 20.5H21L19 13M8 16.8H8.1M12 16.8H12.1M16 16.8H16.1",
  hadiah:
    "M3 5.5H21V18.5H3ZM12.5 8.5V15.5M5.5 11.5H10M5.5 14.5H10M15.5 8.5H18.5V11.5H15.5ZM15.5 15H18.5",
};

const rsvpClassNames = {
  heading: "font-rol-tangan text-4xl text-rol-cokelat",
  field:
    "rounded-sm border border-rol-cokelat/70 bg-[#fff8ec] focus-visible:outline-2 focus-visible:outline-rol-cokelat",
  option:
    "rounded-sm border border-rol-cokelat/70 bg-[#fff8ec] has-checked:border-rol-cokelat has-checked:bg-rol-cokelat has-checked:text-rol-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rol-cokelat",
  note: "border border-dashed border-rol-cokelat/60",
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
      className={`${script.variable} ${serif.variable} ${typed.variable} bg-rol-gading font-rol-serif text-base leading-relaxed text-rol-tinta`}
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

        <FilmEdge />
        <section
          id="mempelai"
          tabIndex={-1}
          className="ruang-rol ruang-dinding px-5 pt-16 pb-28 outline-none md:px-10 md:pt-20 md:pb-36"
        >
          <Dust />
          <div data-muncul="naik" className="papan-bioskop">
            <div aria-hidden="true" className="lampu-keliling" />
            <h2>Kedua mempelai</h2>
          </div>
          <div className="relative mx-auto mt-12 grid max-w-4xl gap-12 md:mt-16 md:grid-cols-2 md:gap-14">
            <Poster person={bride} index={0} />
            <Poster person={groom} index={1} />
          </div>
        </section>

        {invitation.loveStory.length > 0 && (
          <>
            <TornEdge />
            <section className="ruang-rol ruang-kertas px-4 pt-16 pb-28 md:px-10 md:pt-20 md:pb-36">
              <Blossoms
                onScroll
                className="top-36 -left-7 w-32 md:top-32 md:-left-4 md:w-48 lg:w-64"
              />
              <Blossoms
                onScroll
                className="-right-5 -bottom-4 z-2 w-44 -scale-100 md:w-72"
              />
              <Heading>Kisah kami</Heading>
              <div className="gulungan">
                <div aria-hidden="true" className="gulungan-rol">
                  <Reel className="size-full" />
                </div>
                <ol>
                  {invitation.loveStory.map((item, index) => (
                    <StoryFrame key={item.id} item={item} number={index + 1} />
                  ))}
                </ol>
              </div>
            </section>
          </>
        )}

        {mainEvent && (
          <>
            <FilmEdge />
            <section className="ruang-rol ruang-senja px-5 pt-16 pb-28 text-center text-rol-gading md:pt-20 md:pb-36">
              <div aria-hidden="true" className="foto-lama senja-foto">
                <Image
                  src={invitation.coverPhotoUrl ?? `${ART}/padang-lebar.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 100vw, 120vw"
                />
              </div>
              <Dust />
              <Heading className="text-rol-gading">Menuju hari bahagia</Heading>
              <p
                data-muncul="naik"
                style={delay(100)}
                className="relative mt-3 text-lg font-semibold"
              >
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
              <FilmLeader target={mainEvent.startsAt} />
            </section>
          </>
        )}

        {events.length > 0 && (
          <>
            <TornEdge />
            <section
              id="acara"
              tabIndex={-1}
              className="ruang-rol ruang-kertas px-5 pt-16 pb-32 outline-none md:px-10 md:pt-20 md:pb-40"
            >
              <Blossoms
                onScroll
                className="top-50 -right-7 w-36 -scale-x-100 md:top-20 md:w-48 lg:w-64"
              />
              <Blossoms
                onScroll
                className="-bottom-4 -left-5 w-40 -scale-y-100 md:w-72"
              />
              <Heading>Waktu &amp; tempat</Heading>
              <ul className="relative mx-auto mt-16 flex max-w-4xl flex-wrap justify-center gap-x-12 gap-y-24 *:w-full *:max-w-sm md:*:w-[calc(50%-1.5rem)]">
                {events.map((event, index) => (
                  <Clapperboard
                    key={event.id}
                    index={index}
                    event={event}
                    invitation={invitation}
                    calendarPath={calendarPath}
                  />
                ))}
              </ul>
            </section>
          </>
        )}

        {invitation.gallery.length > 0 && (
          <>
            <FilmEdge />
            <section
              id="galeri"
              tabIndex={-1}
              className="ruang-rol kamar-gelap pt-16 pb-28 outline-none md:pt-20 md:pb-36"
            >
              <div aria-hidden="true" className="lampu-gantung" />
              <Heading className="pt-24 text-rol-emas-muda">Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                reveal="jepit"
                className="tali-foto"
                imageSizes="(min-width: 768px) 300px, 45vw"
                itemClassName="cetakan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rol-emas-muda"
              />
            </section>
          </>
        )}

        <FilmEdge />
        <section
          id="rsvp"
          tabIndex={-1}
          className="ruang-rol ruang-meja-kayu px-4 pt-16 pb-28 outline-none md:px-10 md:pt-24 md:pb-36"
        >
          <div className="relative mx-auto max-w-xl">
            <div data-muncul="ketik" className="kertas-ketik">
              <Heading>Konfirmasi kehadiran</Heading>
              <Rsvp
                guestName={guestName}
                source={rsvp}
                classNames={rsvpClassNames}
              />
            </div>
            <Typewriter />
          </div>
        </section>

        {invitation.gifts.length > 0 && (
          <>
            <TornEdge />
            <section
              id="hadiah"
              tabIndex={-1}
              className="ruang-rol ruang-kertas px-5 pt-16 pb-32 outline-none md:px-10 md:pt-20 md:pb-40"
            >
              <Blossoms
                onScroll
                className="top-68 -left-6 w-36 md:top-20 md:w-48 lg:w-64"
              />
              <Blossoms
                onScroll
                className="-right-5 -bottom-4 w-40 -scale-100 md:w-72"
              />
              <Heading>Amplop digital</Heading>
              <p
                data-muncul="naik"
                style={delay(100)}
                className="relative mx-auto mt-4 max-w-sm text-center text-balance"
              >
                Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda
                kasih, silakan melalui pilihan berikut.
              </p>
              <ul className="relative mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-8 *:w-full *:max-w-sm md:*:w-80">
                {invitation.gifts.map((gift, index) => (
                  <Postcard key={gift.id} gift={gift} index={index} />
                ))}
              </ul>
            </section>
          </>
        )}

        <FilmEdge />
        <footer className="ruang-rol ruang-bioskop text-center text-rol-gading">
          <div data-muncul="layar" className="panggung-layar">
            <div className="layar">
              <div className="foto-lama">
                <Image
                  src={invitation.coverPhotoUrl ?? `${ART}/padang-lebar.webp`}
                  alt={
                    invitation.coverPhotoUrl
                      ? `Foto ${bride.nickname} dan ${groom.nickname}`
                      : ""
                  }
                  fill
                  sizes="(min-width: 768px) 48rem, 90vw"
                />
              </div>
              <p
                style={{ fontSize: `calc(${nameSize} * 0.78)` }}
                className="layar-nama"
              >
                {bride.nickname} &amp; {groom.nickname}
              </p>
            </div>
            <div aria-hidden="true" className="tirai-rol" />
            <div aria-hidden="true" className="tirai-rol tirai-rol-kanan" />
          </div>
          <div aria-hidden="true" className="sorot-penonton" />
          <p
            data-muncul="kredit"
            className="relative z-1 mx-auto max-w-md px-8 pt-10 text-lg text-balance whitespace-pre-line wrap-anywhere"
          >
            {invitation.closingText}
          </p>
          <Seats />
        </footer>
        {beforeCredit}
        <Credit
          className="bg-rol-malam text-rol-gading"
          logoClassName="text-rol-emas-muda"
        />
        <ScrollWatcher />

        <SectionNav
          sections={getSections(invitation)}
          className="rol-menu"
          itemClassName="transition duration-300 active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
          icons={menuIcons}
        />
      </OpeningGate>
    </div>
  );
}
