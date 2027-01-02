import { Gabriela, Spectral } from "next/font/google";
import Image from "next/image";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate } from "@/lib/format-date";
import {
  getMainEvent,
  getSections,
  initial,
  longestWordLength,
} from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { Gate } from "./gate";
import { Arabesque, delay, Flourish } from "./ornaments";
import { PalaceScene } from "./palace-scene";
import {
  buttonClass,
  EventCard,
  GiftCard,
  Heading,
  outlineButtonClass,
  PersonProfile,
  StoryEntry,
} from "./sections";

const display = Gabriela({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-zamrud-nama",
});
const serif = Spectral({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--huruf-zamrud-serif",
});

const rsvpClassNames = {
  heading: "font-zamrud-nama text-4xl text-zamrud-hijau",
  field:
    "rounded-xl border border-zamrud-hijau/60 bg-white focus-visible:outline-2 focus-visible:outline-zamrud-hijau",
  option:
    "rounded-xl border border-zamrud-hijau/60 bg-white has-checked:border-zamrud-hijau has-checked:bg-zamrud-hijau has-checked:text-zamrud-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zamrud-hijau",
  note: "rounded-xl bg-zamrud-krem",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-zamrud-emas/50",
  check: "bg-zamrud-krem text-zamrud-hijau",
};

export function TheEmeraldPalace({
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
  // Di sampul ruangnya selebar lengkungan gapura. Nama panjang jadi dua baris.
  const coverSize = `min(calc(min(100cqw, 60cqh) * ${Math.min(0.115, Math.max(0.062, 1.05 / (names.length + 2)), 1 / longestWord).toFixed(3)}), 7cqh)`;
  const nameSize = `min(${Math.max(8, Math.min(12, 140 / (names.length + 2))).toFixed(1)}vw, ${(115 / longestWord).toFixed(1)}vw, 7svh, 3.5rem)`;

  return (
    <div
      data-tema="the-emerald-palace"
      className={`${display.variable} ${serif.variable} bg-zamrud-gading font-zamrud-serif text-base leading-relaxed text-zamrud-tinta`}
    >
      <OpeningGate
        coverClassName="zamrud-sampul"
        // Sampul hilang setelah kamera melewati gapuranya.
        coverOpenClassName="opacity-0 duration-200 delay-3600"
        buttonClassName="zamrud-tombol sampul-masuk tombol-buka z-20 mt-[1.6cqh] mb-5 inline-flex min-h-11 shrink-0 items-center justify-center gap-2.5 rounded-xl px-6 text-[0.95rem] font-semibold text-zamrud-gading transition duration-300 [--tunda:900ms] hover:brightness-125 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-zamrud-gading"
        music={invitation.music}
        musicButtonClassName="border border-zamrud-emas bg-zamrud-hijau text-zamrud-emas-muda focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zamrud-emas"
        cover={
          <Gate
            photoUrl={invitation.coverPhotoUrl}
            photoAlt={`Foto ${bride.nickname} dan ${groom.nickname}`}
            initials={`${initial(bride.nickname)} & ${initial(groom.nickname)}`}
            guest={
              <div
                className="gerbang-tamu sampul-masuk pt-[0.5cqh]"
                style={delay(700)}
              >
                <p className="text-xs font-semibold">Kepada Yth.</p>
                <p className="mx-auto max-w-56 text-[0.95rem] leading-tight font-semibold wrap-anywhere">
                  <GuestName
                    guestName={guestName}
                    longClassName="block text-[0.85em]"
                  />
                </p>
              </div>
            }
          >
            <div className="sampul-masuk" style={delay(200)}>
              <Arabesque className="mx-auto w-[min(5.5rem,12cqh)] text-zamrud-emas-muda" />
              <p
                lang="en"
                className="mt-[0.5cqh] text-[min(0.8rem,1.9cqh)] tracking-[0.18em] uppercase"
              >
                The Wedding of
              </p>
            </div>
            <h1
              style={{ fontSize: coverSize, ...delay(350) }}
              className="zamrud-emas sampul-masuk max-w-[calc(min(100cqw,60cqh)*0.68)] font-zamrud-nama leading-[1.15] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </h1>
            {mainEvent && (
              <p
                className="zamrud-tanggal sampul-masuk mt-[0.5cqh] px-3 py-0.5 text-[min(0.85rem,2.1cqh)]"
                style={delay(500)}
              >
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
            )}
          </Gate>
        }
      >
        <PalaceScene>
          {invitation.openingText && (
            <p
              className="istana-masuk max-w-lg text-[min(1rem,2.5svh)] leading-snug text-balance whitespace-pre-line wrap-anywhere md:text-[min(1.125rem,2.5svh)]"
              style={delay(4600)}
            >
              {invitation.openingText}
            </p>
          )}
          <div className="istana-masuk" style={delay(4800)}>
            <Flourish className="mx-auto mt-[min(0.75rem,1.5svh)] w-40 text-zamrud-emas-muda" />
          </div>
          <h1
            style={{ fontSize: nameSize, ...delay(4950) }}
            className="zamrud-emas istana-masuk mt-1 max-w-full font-zamrud-nama leading-[1.15] text-balance wrap-anywhere [text-shadow:none]"
          >
            {bride.nickname} &amp; {groom.nickname}
          </h1>
          {mainEvent && (
            <p className="istana-masuk mt-1 font-semibold" style={delay(5150)}>
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
          )}
        </PalaceScene>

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
            className="text-center font-zamrud-nama text-7xl leading-none text-zamrud-emas md:self-center md:text-8xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-zamrud-krem px-6 py-24 md:py-32">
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
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:py-4 *:items-center *:justify-center *:border *:border-zamrud-emas *:bg-white/95 md:gap-4"
                numberClassName="text-3xl leading-tight font-bold tabular-nums text-zamrud-hijau data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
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
            className="relative overflow-clip bg-zamrud-krem px-4 py-24 outline-none md:px-6 md:py-32"
          >
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full border border-zamrud-emas p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zamrud-hijau"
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
            className="bg-zamrud-krem px-6 py-24 outline-none md:py-32"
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

        <footer className="bg-zamrud-hijau px-6 py-24 text-center text-zamrud-gading md:py-32">
          <div data-muncul="naik">
            {invitation.coverPhotoUrl && (
              <div className="mx-auto mb-10 w-56 border border-zamrud-emas-muda p-2 md:w-72">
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
              className="mt-4 font-zamrud-nama leading-[1.15] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-zamrud-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="zamrud-menu text-zamrud-emas-muda md:rounded-full md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-zamrud-emas-muda after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-zamrud-emas-muda aria-current:font-bold aria-current:text-white"
        />
      </OpeningGate>
    </div>
  );
}
