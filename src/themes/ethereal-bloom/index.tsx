import { Gelasio, Ephesis } from "next/font/google";
import Image from "next/image";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate } from "@/lib/format-date";
import { getMainEvent, getSections } from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { GardenScene } from "./garden-scene";
import { ART, delay, Flourish, Flowers } from "./ornaments";
import {
  buttonClass,
  EventCard,
  GiftCard,
  Heading,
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
  note: "rounded-xl bg-mekar-krem",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-mekar-emas/50",
  check: "bg-mekar-krem text-mekar-anggur",
};

/**
 * Nama ditulis dua baris berundak, jadi ukurannya mengikuti baris terpanjang.
 * `room` adalah lebar yang tersedia, misalnya "86cqw".
 */
function scriptSize(bride: string, groom: string, room: string, max: string) {
  const width = Math.max(bride.length * 0.43 + 1.9, groom.length * 0.45 + 1.6);
  return `min(calc(${room} / ${width.toFixed(2)}), ${max}, 6.5rem)`;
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
        musicButtonClassName="border border-mekar-emas bg-mekar-anggur text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mekar-anggur"
        cover={
          <>
            <div
              aria-hidden="true"
              className="kuncup-latar pointer-events-none absolute overflow-clip"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- harus sama persis dengan kanvas di baliknya */}
              <img
                src={`${ART}/sayap.webp`}
                alt=""
                fetchPriority="high"
                className="kuncup-sayap"
              />
              <div className="kuncup-cahaya" />
              {["kiri-atas", "kanan-atas", "kiri-bawah", "kanan-bawah"].map(
                (corner) => (
                  <Flowers
                    key={corner}
                    name={`sampul-${corner}`}
                    className={`kuncup-bunga kuncup-${corner}`}
                    isFirst
                  />
                ),
              )}
            </div>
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
            className="mekar-nama mt-auto pt-[2svh]"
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
              className="kebun-masuk mt-[1svh] text-[clamp(0.75rem,1.9svh,0.95rem)] font-semibold"
              style={delay(8400)}
            >
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
          )}
        </GardenScene>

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
            className="text-center font-mekar-nama text-7xl leading-none text-mekar-emas md:self-center md:text-8xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-mekar-krem px-6 py-24 md:py-32">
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
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:py-4 *:items-center *:justify-center *:border *:border-mekar-emas *:bg-white/95 md:gap-4"
                numberClassName="text-3xl leading-tight font-bold tabular-nums text-mekar-anggur data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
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
            className="relative overflow-clip bg-mekar-krem px-4 py-24 outline-none md:px-6 md:py-32"
          >
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full border border-mekar-emas p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mekar-anggur"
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
            className="bg-mekar-krem px-6 py-24 outline-none md:py-32"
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

        <footer className="bg-mekar-anggur px-6 py-24 text-center text-mekar-gading md:py-32">
          <div data-muncul="naik">
            {invitation.coverPhotoUrl && (
              <div className="mx-auto mb-10 w-56 border border-mekar-emas-muda p-2 md:w-72">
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
            <Flourish className="mx-auto mt-6 w-48 text-mekar-emas-muda" />
            <p style={{ fontSize: nameSize }} className="mekar-nama mt-4">
              <span>
                {bride.nickname} <i>&amp;</i>
              </span>{" "}
              <span>{groom.nickname}</span>
            </p>
          </div>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-mekar-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="mekar-menu text-mekar-anggur md:rounded-full md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-mekar-anggur after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-mekar-tinta focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mekar-anggur aria-current:font-bold"
        />
      </OpeningGate>
    </div>
  );
}
