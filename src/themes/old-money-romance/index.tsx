import { Great_Vibes, Libre_Caslon_Text } from "next/font/google";
import Image from "next/image";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate, formatNumericDate } from "@/lib/format-date";
import {
  getMainEvent,
  getSections,
  initial,
  longestWordLength,
} from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { Envelope } from "./envelope";
import { HallScene } from "./hall-scene";
import { ART, delay, Flourish } from "./ornaments";
import {
  buttonClass,
  EventCard,
  GiftCard,
  Heading,
  outlineButtonClass,
  PersonProfile,
  StoryEntry,
} from "./sections";

const script = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-romansa-tangan",
});
const serif = Libre_Caslon_Text({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--huruf-romansa-serif",
});

const rsvpClassNames = {
  heading: "font-romansa-tangan text-4xl text-romansa-marun",
  field:
    "rounded-xl border border-romansa-marun/60 bg-white focus-visible:outline-2 focus-visible:outline-romansa-marun",
  option:
    "rounded-xl border border-romansa-marun/60 bg-white has-checked:border-romansa-marun has-checked:bg-romansa-marun has-checked:text-romansa-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-romansa-marun",
  note: "rounded-xl bg-romansa-krem",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-romansa-emas/50",
  check: "bg-romansa-krem text-romansa-marun",
};

export function OldMoneyRomance({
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
  // Di amplop namanya satu baris dan tidak menyentuh garis lipatan saku.
  const coverSize = `min(${Math.max(6, Math.min(8.4, 118 / (names.length + 2))).toFixed(1)}vw, ${(110 / longestWord).toFixed(1)}vw, max(${(56 / longestWord).toFixed(1)}cqh, ${(20 / longestWord).toFixed(1)}rem), 5.8cqh, 2.4rem)`;
  // Di aula ruangnya dibatasi pilar, jadi ukurannya dihitung dari satu baris.
  const nameSize = `min(${Math.max(8.5, Math.min(13, 150 / (names.length + 2))).toFixed(1)}vw, ${(110 / longestWord).toFixed(1)}vw, 9svh, 3.25rem)`;

  return (
    <div
      data-tema="old-money-romance"
      className={`${script.variable} ${serif.variable} bg-romansa-gading font-romansa-serif text-base leading-relaxed text-romansa-tinta`}
    >
      <OpeningGate
        coverClassName="romansa-sampul bg-romansa-malam"
        // Sampul tetap ada selama amplopnya dibuka, lalu hilang sekejap.
        coverOpenClassName="opacity-0 duration-150 delay-3300"
        buttonClassName="romansa-tombol sampul-masuk tombol-buka z-20 mt-[2cqh] mb-4 inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-5 text-[0.8rem] font-bold text-romansa-marun transition duration-300 [--tunda:900ms] hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-romansa-emas-muda"
        music={invitation.music}
        musicButtonClassName="border border-romansa-emas bg-romansa-gading text-romansa-marun focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-romansa-marun"
        cover={
          <Envelope
            initials={[initial(bride.nickname), initial(groom.nickname)]}
          >
            <h1
              style={{ fontSize: coverSize, ...delay(300) }}
              className="romansa-emas sampul-masuk max-w-[min(100%,44cqh)] font-romansa-tangan leading-[1.15] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </h1>
            <div className="sampul-masuk" style={delay(450)}>
              <Flourish className="mx-auto mt-[0.5cqh] w-[min(8rem,18cqh)]" />
              {mainEvent && (
                <p className="mt-[0.5cqh] text-sm tracking-[0.14em] text-romansa-emas-muda">
                  {formatNumericDate(mainEvent.startsAt, mainEvent.timeZone)}
                </p>
              )}
            </div>
            <div
              className="sampul-masuk mt-[2cqh] text-romansa-gading"
              style={delay(600)}
            >
              <p className="text-xs">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <p className="mx-auto mt-0.5 max-w-60 text-base leading-snug font-bold wrap-anywhere">
                <GuestName guestName={guestName} />
              </p>
            </div>
            <div aria-hidden="true" className="romansa-rumah-kecil">
              {/* eslint-disable-next-line @next/next/no-img-element -- hiasan kecil */}
              <img src={`${ART}/rumah-kecil.webp`} alt="" />
            </div>
          </Envelope>
        }
      >
        <HallScene>
          {invitation.openingText && (
            <>
              <div className="aula-masuk" style={delay(4300)}>
                <Flourish className="mx-auto w-36" />
              </div>
              <p
                className="aula-masuk mt-3 text-balance whitespace-pre-line wrap-anywhere md:text-lg"
                style={delay(4450)}
              >
                {invitation.openingText}
              </p>
            </>
          )}
          <div className="aula-masuk" style={delay(4650)}>
            <Flourish className="mx-auto mt-2 w-36" />
          </div>
          <h1
            style={{ fontSize: nameSize, ...delay(4800) }}
            className="aula-masuk aula-nama mt-2 max-w-full font-romansa-tangan leading-[1.15] text-balance text-romansa-marun wrap-anywhere"
          >
            {bride.nickname} &amp; {groom.nickname}
          </h1>
          {mainEvent && (
            <p className="aula-masuk mt-2 font-bold" style={delay(5000)}>
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
          )}
        </HallScene>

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
            className="text-center font-romansa-tangan text-7xl leading-none text-romansa-emas md:self-center md:text-8xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-romansa-krem px-6 py-24 md:py-32">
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
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:py-4 *:items-center *:justify-center *:border *:border-romansa-emas *:bg-white/95 md:gap-4"
                numberClassName="text-3xl leading-tight font-bold tabular-nums text-romansa-marun data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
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
            className="relative overflow-clip bg-romansa-krem px-4 py-24 outline-none md:px-6 md:py-32"
          >
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full border border-romansa-emas p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-romansa-marun"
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
            className="bg-romansa-krem px-6 py-24 outline-none md:py-32"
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

        <footer className="bg-romansa-marun px-6 py-24 text-center text-romansa-gading md:py-32">
          <div data-muncul="naik">
            {invitation.coverPhotoUrl && (
              <div className="mx-auto mb-10 w-56 border border-romansa-emas-muda p-2 md:w-72">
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
              className="romansa-emas mt-4 font-romansa-tangan leading-[1.15] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-romansa-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="border-t border-romansa-emas/50 bg-romansa-gading/95 backdrop-blur-sm md:rounded-full md:border md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-romansa-marun after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-romansa-marun focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-romansa-marun aria-current:font-bold aria-current:text-romansa-marun"
        />
      </OpeningGate>
    </div>
  );
}
