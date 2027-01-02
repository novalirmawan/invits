/* eslint-disable @next/next/no-img-element -- latar dan hiasan yang sudah
   diperkecil */
import { Gelasio, Ephesis } from "next/font/google";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { ScrollWatcher } from "@/components/invitation/scroll-watcher";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate } from "@/lib/format-date";
import { getMainEvent, getSections } from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { CoverBackdrop } from "./cover-backdrop";
import { GardenScene } from "./garden-scene";
import {
  ART,
  Butterfly,
  delay,
  Fireflies,
  Flourish,
  Flowers,
  menuIcons,
  MusicNote,
  Petals,
} from "./ornaments";
import {
  buttonClass,
  EventCard,
  GiftCard,
  Heading,
  LetterFlight,
  outlineButtonClass,
  PersonProfile,
  StoryEntry,
} from "./sections";

const display = Ephesis({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-mekar-nama",
});
const serif = Gelasio({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--huruf-mekar-serif",
});

const rsvpClassNames = {
  heading: "font-mekar-nama text-4xl text-mekar-anggur",
  field:
    "rounded-xl border border-mekar-anggur/60 bg-white focus-visible:outline-2 focus-visible:outline-mekar-anggur",
  option:
    "rounded-xl border border-mekar-anggur/60 bg-white has-checked:border-mekar-anggur has-checked:bg-mekar-anggur has-checked:text-mekar-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mekar-anggur",
  note: "rounded-xl border border-dashed border-mekar-anggur/40",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-mekar-emas/50",
  check: "senja-terkirim bg-mekar-krem text-mekar-anggur",
};

/**
 * Nama ditulis dua baris berundak, jadi ukurannya mengikuti baris terpanjang.
 * `room` adalah lebar yang tersedia, misalnya "86cqw".
 */
function scriptSize(bride: string, groom: string, room: string, max: string) {
  const width = Math.max(bride.length * 0.43 + 1.9, groom.length * 0.45 + 1.6);
  return `min(calc(${room} / ${width.toFixed(2)}), ${max}, 6.5rem)`;
}

/** Warna langit di ujung bawah tiap bagian, dari senja sampai malam. */
const SKY = {
  pembuka: "#f5dcea",
  mempelai: "#f0daee",
  kisah: "#e5d1ee",
  hitung: "#dac6ec",
  acara: "#c9b3e6",
  galeri: "#a695d8",
  rsvp: "#6d61b0",
  hadiah: "#34337a",
  penutup: "#15173f",
};

type Part = keyof typeof SKY;

/** Setiap bagian melanjutkan warna bagian sebelumnya, walau ada yang kosong. */
function getSkies(parts: Part[]) {
  const skies: Partial<Record<Part, CSSProperties>> = {};
  let previous = SKY.pembuka;
  for (const part of parts) {
    skies[part] = {
      "--dari-langit": previous,
      "--ke-langit": SKY[part],
    } as CSSProperties;
    previous = SKY[part];
  }
  return skies;
}

export function EtherealBloom({
  invitation,
  calendarPath,
  rsvp,
  guestName,
  beforeCredit,
}: ThemeProps) {
  const { bride, groom, events } = invitation;
  const mainEvent = getMainEvent(invitation);
  const nicknames = [bride.nickname, groom.nickname] as const;
  const coverSize = scriptSize(...nicknames, "min(88cqw, 76cqh)", "10.6cqh");
  const nameSize = scriptSize(...nicknames, "min(76vw, 47svh)", "9.2svh");

  const hasStory = invitation.loveStory.length > 0;
  const hasGallery = invitation.gallery.length > 0;
  const hasGifts = invitation.gifts.length > 0;
  const parts: (Part | false | undefined)[] = [
    "mempelai",
    hasStory && "kisah",
    mainEvent && "hitung",
    events.length > 0 && "acara",
    hasGallery && "galeri",
    "rsvp",
    hasGifts && "hadiah",
    "penutup",
  ];
  const sky = getSkies(parts.filter((part): part is Part => !!part));

  return (
    <div
      data-tema="ethereal-bloom"
      className={`${display.variable} ${serif.variable} bg-mekar-gading font-mekar-serif text-base leading-relaxed text-mekar-tinta`}
    >
      <OpeningGate
        coverClassName="mekar-sampul"
        // Hiasan keluar dulu, lalu yang tersisa hanya sayap kupu-kupunya.
        coverOpenClassName="opacity-0 duration-300 delay-1100"
        buttonClassName="mekar-tombol sampul-masuk tombol-buka z-10 inline-flex shrink-0 items-center justify-center font-semibold text-white transition duration-300 [--tunda:900ms] hover:brightness-110 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mekar-anggur"
        music={invitation.music}
        musicIcon={<MusicNote />}
        musicButtonClassName="senja-musik text-mekar-gading transition active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mekar-anggur"
        cover={
          <>
            <CoverBackdrop />
            <div className="kuncup-isi">
              <div className="sampul-masuk kuncup-naik" style={delay(200)}>
                <Flourish
                  name="atas"
                  className="mx-auto w-[15cqh] max-w-[30cqw]"
                />
                <p lang="en" className="kuncup-judul">
                  The Wedding of
                </p>
              </div>
              <h1
                style={{ fontSize: coverSize }}
                className="kuncup-nama kuncup-naik mekar-nama"
              >
                <span>
                  {bride.nickname} <i>&amp;</i>
                </span>{" "}
                <span>{groom.nickname}</span>
              </h1>
              <div className="sampul-masuk kuncup-naik" style={delay(450)}>
                <Flourish className="mx-auto w-[15cqh] max-w-[30cqw]" />
              </div>
              {mainEvent && (
                <p
                  className="kuncup-tanggal sampul-masuk kuncup-turun"
                  style={delay(550)}
                >
                  <span>
                    {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                  </span>
                </p>
              )}
              <div
                className="kuncup-tamu sampul-masuk kuncup-turun"
                style={delay(700)}
              >
                <p className="kuncup-yth">Kepada Yth.</p>
                <p className="mx-auto max-w-[15em] text-[clamp(0.85rem,2.25cqh,1.1rem)] leading-tight font-bold wrap-anywhere">
                  <GuestName
                    guestName={guestName}
                    longClassName="block text-[0.82em]"
                  />
                </p>
                <Flourish
                  name="garis"
                  className="mx-auto mt-[0.8cqh] w-[17cqh] text-mekar-emas"
                />
              </div>
            </div>
          </>
        }
      >
        <GardenScene>
          {invitation.openingText && (
            <p
              className="kebun-masuk max-w-[min(14.5rem,60vw)] text-[clamp(0.75rem,1.95svh,0.95rem)] leading-snug text-balance whitespace-pre-line wrap-anywhere "
              style={delay(6700)}
            >
              {invitation.openingText}
            </p>
          )}
          <h1
            style={{ fontSize: nameSize }}
            className="mekar-nama my-auto py-[2svh]"
          >
            <span className="kebun-tertulis" style={delay(7100)}>
              {bride.nickname} <i>&amp;</i>
            </span>{" "}
            <span className="kebun-tertulis" style={delay(7800)}>
              {groom.nickname}
            </span>
          </h1>
          {mainEvent && (
            <p
              className="kebun-masuk text-[clamp(0.75rem,1.9svh,0.95rem)] font-semibold"
              style={delay(8400)}
            >
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
          )}
        </GardenScene>

        <ScrollWatcher />
        <div aria-hidden="true" className="senja-angin">
          <Petals />
        </div>

        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          style={sky.mempelai}
          className="senja pt-16 pb-16 outline-none md:pt-28 md:pb-28"
        >
          <div aria-hidden="true" className="senja-urat" />
          <div className="relative mx-auto grid max-w-5xl gap-6 px-6 md:grid-cols-[1fr_auto_1fr] md:gap-8">
            <PersonProfile person={bride} />
            <p
              aria-hidden="true"
              data-muncul="naik"
              className="senja-judul text-center font-mekar-nama text-7xl leading-none md:self-center md:text-8xl"
            >
              &amp;
            </p>
            <PersonProfile person={groom} isRight />
          </div>
        </section>

        {hasStory && (
          <section style={sky.kisah} className="senja px-5 py-20 md:py-28">
            <div aria-hidden="true" className="senja-awan" />
            <div className="relative mx-auto max-w-4xl">
              <Heading>Kisah kami</Heading>
              <ol className="mt-4">
                {invitation.loveStory.map((item) => (
                  <StoryEntry key={item.id} item={item} />
                ))}
              </ol>
            </div>
          </section>
        )}

        {mainEvent && (
          <section style={sky.hitung} className="senja senja-hitung">
            <div data-muncul="dekat" className="senja-potret">
              {invitation.coverPhotoUrl ? (
                <Image
                  src={invitation.coverPhotoUrl}
                  alt={`Foto ${bride.nickname} dan ${groom.nickname}`}
                  fill
                  sizes="100vw"
                  className="object-cover object-[50%_25%]"
                />
              ) : (
                <Image
                  src={`${ART}/taman-lebar.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 100vw, 250vw"
                  className="object-cover object-[50%_100%]"
                />
              )}
            </div>
            <Flowers
              name="bunga-kiri-bawah"
              className="senja-tepi senja-tepi-kiri"
              isLazy
            />
            <Flowers
              name="bunga-kanan-bawah"
              className="senja-tepi senja-tepi-kanan"
              isLazy
            />
            <div className="relative px-4 text-center">
              <Heading>Menuju hari bahagia</Heading>
              <p
                data-muncul="naik"
                style={delay(100)}
                className="senja-judul mt-2 mb-6 font-semibold"
              >
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
              <div data-muncul="medali" className="senja-judul">
                <Countdown
                  target={mainEvent.startsAt}
                  className="senja-medali"
                  numberClassName="text-[1.6rem] leading-none font-semibold tabular-nums data-panjang:text-lg md:text-4xl md:data-panjang:text-2xl"
                  labelClassName="mt-1 text-xs leading-none md:text-sm"
                />
              </div>
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section
            id="acara"
            tabIndex={-1}
            style={sky.acara}
            className="senja px-5 py-20 outline-none md:py-28"
          >
            <div aria-hidden="true" className="senja-awan" />
            <Heading className="relative">Waktu &amp; tempat</Heading>
            <ul className="relative mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-10 *:w-full *:max-w-sm">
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

        {hasGallery && (
          <section
            id="galeri"
            tabIndex={-1}
            style={sky.galeri}
            className="senja px-4 py-20 outline-none md:px-6 md:py-28"
          >
            <div aria-hidden="true" className="senja-awan" />
            <div className="relative mx-auto max-w-5xl">
              <div className="relative">
                <Heading>Galeri</Heading>
                <Butterfly
                  className="top-0 right-[14%] w-12"
                  from="40vw, 14rem"
                  tilt={22}
                  startMs={300}
                />
              </div>
              <Gallery
                items={invitation.gallery}
                reveal="merekah"
                className="senja-galeri"
                imageSizes="(min-width: 768px) 340px, 50vw"
                itemClassName="senja-bingkai-foto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mekar-anggur"
              />
            </div>
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          style={sky.rsvp}
          className="senja px-4 pt-24 pb-20 outline-none md:pt-32 md:pb-28"
        >
          <div className="relative mx-auto max-w-xl">
            <div data-muncul="naik" className="senja-surat">
              <span aria-hidden="true" className="senja-segel">
                <img src={`${ART}/kuntum.webp`} alt="" loading="lazy" />
              </span>
              <Heading>Konfirmasi kehadiran</Heading>
              <Rsvp
                guestName={guestName}
                source={rsvp}
                classNames={rsvpClassNames}
              />
              <LetterFlight />
            </div>
          </div>
        </section>

        {hasGifts && (
          <section
            id="hadiah"
            tabIndex={-1}
            style={sky.hadiah}
            className="senja senja-gelap px-5 py-20 outline-none md:py-28"
          >
            <div aria-hidden="true" className="senja-bintang" />
            <Heading className="relative">Amplop digital</Heading>
            <p
              data-muncul="naik"
              style={delay(100)}
              className="relative mx-auto mt-4 max-w-md text-center text-balance"
            >
              Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda kasih,
              silakan melalui pilihan berikut.
            </p>
            <ul className="relative mx-auto mt-12 flex max-w-5xl flex-wrap justify-center gap-12 *:w-full *:max-w-88">
              {invitation.gifts.map((gift, index) => (
                <GiftCard key={gift.id} gift={gift} index={index} />
              ))}
            </ul>
          </section>
        )}

        <footer style={sky.penutup} className="senja senja-gelap senja-malam">
          <div aria-hidden="true" className="senja-bintang" />
          <div aria-hidden="true" className="senja-taman">
            <picture>
              <source
                media="(max-aspect-ratio: 3/5)"
                srcSet={`${ART}/taman.webp`}
              />
              <img src={`${ART}/taman-lebar.webp`} alt="" loading="lazy" />
            </picture>
          </div>
          <Flowers
            name="bunga-kiri-bawah"
            className="senja-tepi senja-tepi-kiri"
            isLazy
          />
          <Flowers
            name="bunga-kanan-bawah"
            className="senja-tepi senja-tepi-kanan"
            isLazy
          />
          <div aria-hidden="true" className="absolute inset-0">
            <Fireflies />
          </div>
          <div className="relative px-8 text-center">
            <p
              data-muncul="naik"
              className="mx-auto max-w-md text-balance whitespace-pre-line wrap-anywhere"
            >
              {invitation.closingText}
            </p>
            <div className="relative mx-auto mt-20 w-fit max-w-full">
              <p
                data-muncul="naik"
                style={{ fontSize: nameSize, ...delay(200) }}
                className="mekar-nama"
              >
                <span>
                  {bride.nickname} <i>&amp;</i>
                </span>{" "}
                <span>{groom.nickname}</span>
              </p>
              <Butterfly
                className="-top-12 right-[6%] w-14"
                from="50vw, -30vh"
                tilt={20}
                startMs={500}
              />
              <Butterfly
                className="-bottom-8 left-[6%] w-12"
                from="-60vw, 20vh"
                tilt={-22}
                startMs={800}
              />
              <Butterfly
                className="-top-9 left-[14%] w-8"
                from="-40vw, -20vh"
                tilt={-12}
                startMs={1200}
              />
              <Butterfly
                className="right-[8%] -bottom-12 w-9"
                from="40vw, 26vh"
                tilt={14}
                startMs={1500}
              />
            </div>
            <div data-muncul="naik" style={delay(400)}>
              <Flourish className="mx-auto mt-12 w-40 text-mekar-emas-muda" />
            </div>
          </div>
        </footer>
        <div className="bg-[#15173f] text-mekar-gading">
          {beforeCredit}
          <Credit className="" logoClassName="text-mekar-emas-muda" />
        </div>

        <SectionNav
          sections={getSections(invitation)}
          icons={menuIcons}
          className="mekar-menu text-mekar-anggur"
          itemClassName="senja-tab transition duration-300 active:scale-90 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mekar-anggur aria-current:font-semibold"
        />
      </OpeningGate>
    </div>
  );
}
