import { Great_Vibes, Libre_Caslon_Text } from "next/font/google";
import Image from "next/image";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { ScrollWatcher } from "@/components/invitation/scroll-watcher";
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
import {
  ART,
  delay,
  FallingPetals,
  Flourish,
  Roses,
  TopRoses,
} from "./ornaments";
import {
  Backdrop,
  buttonClass,
  Chandelier,
  Cornice,
  Drapes,
  EventTicket,
  GiftEnvelope,
  outlineButtonClass,
  PocketWatch,
  Portrait,
  Title,
} from "./sections";
import { StoryAlbum } from "./story-album";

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

// Isian bergaya surat: garis di bawah tulisan, bukan kotak.
const rsvpClassNames = {
  heading: "font-romansa-tangan text-4xl text-romansa-marun",
  field:
    "border-b border-romansa-marun/70 bg-white/45 focus-visible:outline-2 focus-visible:outline-romansa-marun",
  option:
    "rounded-full border border-romansa-marun/70 bg-white/45 text-sm has-checked:border-romansa-marun has-checked:bg-romansa-marun has-checked:text-romansa-gading has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-romansa-marun",
  note: "border-b border-romansa-emas/60",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "surat-ucapan",
  check: "bg-romansa-krem text-romansa-marun",
};

export function TheBurgundyHeirloom({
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
      data-tema="the-burgundy-heirloom"
      className={`${script.variable} ${serif.variable} bg-romansa-gading font-romansa-serif text-base leading-relaxed text-romansa-tinta`}
    >
      <OpeningGate
        coverClassName="romansa-sampul bg-romansa-malam"
        // Sampul tetap ada selama amplopnya dibuka, lalu hilang sekejap.
        coverOpenClassName="opacity-0 duration-150 delay-3300"
        buttonClassName="romansa-tombol sampul-masuk tombol-buka z-20 mt-[2cqh] mb-4 inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-5 text-[0.8rem] font-bold text-romansa-marun transition duration-300 [--tunda:900ms] hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-romansa-emas-muda"
        music={invitation.music}
        musicButtonClassName="border border-romansa-emas bg-romansa-marun text-romansa-emas-muda focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-romansa-emas"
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
              <p className="text-xs">Kepada Yth.</p>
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
          className="ruang ruang-marmer grid gap-16 px-5 pt-16 pb-24 outline-none md:gap-24 md:px-10 md:pt-24 md:pb-32"
        >
          <Portrait person={bride} />
          <p
            aria-hidden="true"
            data-muncul="naik"
            className="mx-auto flex w-full max-w-2xl items-center gap-5 font-romansa-tangan text-7xl leading-none text-romansa-marun before:h-px before:flex-1 before:bg-romansa-emas after:h-px after:flex-1 after:bg-romansa-emas"
          >
            &amp;
          </p>
          <Portrait person={groom} isRight />
        </section>

        {invitation.loveStory.length > 0 && (
          <>
            <Cornice />
            <section className="ruang ruang-beludru py-20 md:py-28">
              <StoryAlbum items={invitation.loveStory} />
            </section>
          </>
        )}

        {mainEvent && (
          <>
            <Cornice />
            <section className="ruang ruang-malam px-6 text-center text-romansa-gading">
              <Backdrop art="malam" />
              <div aria-hidden="true" className="bintang" />
              <div className="relative">
                <PocketWatch target={mainEvent.startsAt} />
                <div data-muncul="naik" style={delay(300)}>
                  <Title className="mt-8 text-romansa-emas-muda">
                    Menuju hari bahagia
                  </Title>
                  <p className="mt-1 font-bold">
                    {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {events.length > 0 && (
          <>
            <Cornice />
            <section
              id="acara"
              tabIndex={-1}
              className="ruang ruang-langit px-4 pt-44 pb-40 outline-none md:px-10 md:pt-48 md:pb-52"
            >
              <Backdrop art="langit-lebar" />
              <Drapes className="w-[46%] max-w-md md:w-[30%]" />
              <div data-muncul="naik" className="relative text-center">
                <Title className="text-romansa-marun">Waktu &amp; tempat</Title>
              </div>
              <ul className="relative mx-auto mt-10 grid max-w-4xl gap-8 md:gap-12">
                {events.map((event) => (
                  <EventTicket
                    key={event.id}
                    event={event}
                    invitation={invitation}
                    calendarPath={calendarPath}
                  />
                ))}
              </ul>
              <Roses
                onScroll
                className="-bottom-2 -left-3 w-40 -scale-y-100 md:w-64"
              />
              <Roses
                onScroll
                startMs={200}
                className="-right-3 -bottom-2 w-40 -scale-100 md:w-64"
              />
            </section>
          </>
        )}

        {invitation.gallery.length > 0 && (
          <>
            <Cornice />
            <section
              id="galeri"
              tabIndex={-1}
              className="ruang ruang-damask px-4 pt-48 pb-24 outline-none md:px-10 md:pt-64 md:pb-32"
            >
              <Chandelier className="w-44 md:w-60" />
              <div data-muncul="naik" className="relative text-center">
                <Title className="papan-nama">Galeri</Title>
              </div>
              <Gallery
                items={invitation.gallery}
                reveal="gantung"
                className="dinding-foto relative mx-auto mt-12 max-w-5xl"
                imageSizes="(min-width: 768px) 340px, 50vw"
                itemClassName="h-full bg-romansa-malam focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-romansa-emas-muda"
              />
            </section>
          </>
        )}

        <Cornice />
        <section
          id="rsvp"
          tabIndex={-1}
          className="ruang ruang-meja px-4 pt-24 pb-28 outline-none md:px-10 md:pt-32 md:pb-36"
        >
          <div className="surat-rsvp relative mx-auto max-w-xl has-[ul]:md:max-w-5xl">
            <div aria-hidden="true" className="surat-alas" />
            <div data-muncul="letak" className="surat-kertas">
              <div className="border-b border-romansa-emas pb-4">
                <p
                  aria-hidden="true"
                  className="font-romansa-tangan text-3xl leading-tight text-[#8a5f17]"
                >
                  {initial(bride.nickname)} &amp; {initial(groom.nickname)}
                </p>
                <Title className="mt-2 max-w-64 text-romansa-marun md:max-w-none">
                  Konfirmasi kehadiran
                </Title>
              </div>
              <div className="surat-isi">
                <Rsvp
                  guestName={guestName}
                  source={rsvp}
                  classNames={rsvpClassNames}
                />
              </div>
            </div>
            <Roses
              onScroll
              className="-top-14 -right-5 w-40 -scale-x-100 md:-top-20 md:-right-14 md:w-60"
            />
          </div>
        </section>

        {invitation.gifts.length > 0 && (
          <>
            <Cornice />
            <section
              id="hadiah"
              tabIndex={-1}
              className="ruang ruang-damask-krem px-6 py-24 outline-none md:px-10 md:py-32"
            >
              <div data-muncul="naik" className="papan-krem">
                <Title className="text-romansa-marun">Amplop digital</Title>
                <p className="mt-3 text-balance">
                  Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda
                  kasih, silakan melalui pilihan berikut.
                </p>
              </div>
              <ul className="mx-auto mt-14 flex max-w-5xl flex-wrap justify-center gap-x-10 gap-y-14 *:w-full *:max-w-80 md:*:w-72">
                {invitation.gifts.map((gift, index) => (
                  <GiftEnvelope key={gift.id} gift={gift} index={index} />
                ))}
              </ul>
            </section>
          </>
        )}

        <Cornice />
        <footer className="ruang panggung text-center text-romansa-gading">
          {invitation.coverPhotoUrl ? (
            <div className="absolute inset-0 overflow-clip">
              <Image
                src={invitation.coverPhotoUrl}
                alt={`Foto ${bride.nickname} dan ${groom.nickname}`}
                fill
                sizes="100vw"
                className="ruang-latar object-cover object-[50%_25%]"
              />
            </div>
          ) : (
            <Backdrop art="malam" />
          )}
          <Drapes className="w-[48%] max-w-xl md:w-[36%]" />
          <TopRoses onScroll startMs={400} />
          <div data-muncul="naik" className="panggung-teks">
            <p className="mx-auto max-w-md text-balance whitespace-pre-line wrap-anywhere">
              {invitation.closingText}
            </p>
            <Flourish className="mx-auto mt-5 w-44" />
            <p
              style={{ fontSize: nameSize }}
              className="romansa-emas mt-2 font-romansa-tangan leading-[1.15] text-balance wrap-anywhere"
            >
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>
        {beforeCredit}
        <Credit
          className="bg-romansa-malam text-romansa-gading"
          logoClassName="text-romansa-emas-muda"
        />

        <FallingPetals />
        <ScrollWatcher />
        <SectionNav
          sections={getSections(invitation)}
          className="romansa-menu text-romansa-emas-muda md:rounded-full md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-romansa-emas-muda after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-romansa-emas-muda aria-current:font-bold aria-current:text-white"
        />
      </OpeningGate>
    </div>
  );
}
