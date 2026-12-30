import { Source_Serif_4, Style_Script } from "next/font/google";
import Image from "next/image";
import { Countdown } from "@/components/invitation/countdown";
import { Credit } from "@/components/invitation/credit";
import { Gallery } from "@/components/invitation/gallery";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { Rsvp } from "@/components/invitation/rsvp";
import { ScrollHint } from "@/components/invitation/scroll-hint";
import { SectionNav } from "@/components/invitation/section-nav";
import { formatDate } from "@/lib/format-date";
import {
  getMainEvent,
  getSections,
  initial,
  longestWordLength,
} from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { BridgeScene } from "./bridge-scene";
import {
  ArchFrame,
  ART,
  CarvedCorner,
  Cloud,
  delay,
  Divider,
  Flowers,
  Lotus,
} from "./ornaments";
import {
  buttonClass,
  EventCard,
  GiftCard,
  Heading,
  outlineButtonClass,
  PersonProfile,
  StoryEntry,
} from "./sections";

/** Kata pembuka sepanjang ini masih muat di lantai jembatan. */
const SHORT_OPENING = 170;

const script = Style_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-sunda-tangan",
});
const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--huruf-sunda-serif",
});

const rsvpClassNames = {
  heading: "font-sunda-tangan text-4xl text-sunda-jati",
  field:
    "rounded-xl border border-sunda-jati/60 bg-white focus-visible:outline-2 focus-visible:outline-sunda-jati",
  option:
    "rounded-xl border border-sunda-jati/60 bg-white has-checked:border-sunda-jati has-checked:bg-sunda-jati has-checked:text-sunda-kertas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sunda-jati",
  note: "rounded-xl bg-sunda-gading",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-sunda-emas/50",
  check: "bg-sunda-gading text-sunda-jati",
};

export function TradisionalSunda({
  invitation,
  calendarPath,
  rsvp,
  guestName,
  beforeCredit,
}: ThemeProps) {
  const { bride, groom, events } = invitation;
  const mainEvent = getMainEvent(invitation);
  // Nama mengecil bila ada kata panjang atau layarnya pendek.
  const longestWord = longestWordLength(`${bride.nickname} ${groom.nickname}`);
  const nameSize = (vw: number, svh: number, rem: number) =>
    `min(${Math.min(vw, 150 / longestWord).toFixed(1)}vw, ${svh}svh, ${rem}rem)`;

  const names = `${bride.nickname} & ${groom.nickname}`;
  const opening = invitation.openingText.trim();
  const isShortOpening = opening.length <= SHORT_OPENING;

  return (
    <div
      data-tema="tradisional-sunda"
      className={`${script.variable} ${serif.variable} bg-sunda-kertas font-sunda-serif text-base leading-relaxed text-sunda-tinta`}
    >
      <OpeningGate
        coverClassName="bg-sunda-kertas"
        coverOpenClassName="opacity-0 duration-1000"
        buttonClassName={`${buttonClass} sampul-masuk tombol-buka z-10 mb-[min(7rem,14svh)] [--tunda:900ms] lg:-mt-[9svh] lg:mb-[26svh] lg:ml-[calc(min(62svh,34rem)*0.75+5rem)]`}
        musicUrl={invitation.music?.url}
        musicButtonClassName="border border-sunda-emas bg-sunda-kertas text-sunda-jati focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sunda-jati"
        cover={
          <>
            <CoverScenery />
            <div className="relative flex w-full max-w-6xl flex-col items-center gap-x-16 px-6 pt-[min(6rem,10svh)] pb-[min(1.25rem,2.4svh)] text-center lg:grid lg:grid-cols-[auto_1fr] lg:gap-x-20 lg:px-16 lg:pt-8">
              <div className="lg:hidden">
                <CoverTitle />
              </div>
              <div className="relative my-[min(1.5rem,2.6svh)] h-[min(33svh-0.75*var(--bar-demo,0px),24rem)] lg:my-0 lg:h-[min(62svh,34rem)]">
                <div className="sampul-foto h-full">
                  <ArchFrame className="h-full">
                    {invitation.coverPhotoUrl ? (
                      <Image
                        src={invitation.coverPhotoUrl}
                        alt=""
                        width={450}
                        height={600}
                        preload
                        className="size-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="pt-[12%] font-sunda-tangan text-[min(4.5rem,8svh)] whitespace-nowrap text-sunda-jati lg:text-8xl"
                      >
                        {initial(bride.nickname)} &amp;{" "}
                        {initial(groom.nickname)}
                      </span>
                    )}
                  </ArchFrame>
                </div>
                <Flowers
                  shape="sanding"
                  className="-bottom-[7%] -left-[20%] w-[60%]"
                />
                <Flowers
                  shape="sanding"
                  order={2}
                  className="-right-[20%] -bottom-[7%] w-[60%] -scale-x-100"
                />
              </div>
              <div className="relative max-w-full min-w-0 lg:pb-[8svh]">
                <div className="hidden lg:block">
                  <CoverTitle />
                </div>
                <h1
                  style={{ fontSize: nameSize(14, 8, 5.5), ...delay(350) }}
                  className="sampul-masuk font-sunda-tangan leading-[1.15] text-balance text-sunda-jati wrap-anywhere lg:mt-6"
                >
                  {names}
                </h1>
                {mainEvent && (
                  <p
                    className="sampul-masuk mt-1 font-semibold lg:mt-4 lg:text-xl"
                    style={delay(500)}
                  >
                    {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
                  </p>
                )}
                <div
                  className="sampul-masuk mt-[min(0.75rem,1.4svh)] lg:mt-8"
                  style={delay(600)}
                >
                  <p className="text-sm">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                  <p className="text-lg leading-snug font-semibold wrap-anywhere lg:text-xl">
                    <GuestName guestName={guestName} />
                  </p>
                </div>
              </div>
            </div>
          </>
        }
      >
        <BridgeScene>
          <>
            {opening && isShortOpening && (
              <>
                <p
                  className="sunda-masuk text-balance whitespace-pre-line"
                  style={delay(4000)}
                >
                  {opening}
                </p>
                <div className="sunda-masuk" style={delay(4200)}>
                  <Divider className="my-[min(0.75rem,1.5svh)]" />
                </div>
              </>
            )}
            {!(opening && isShortOpening) && (
              <p className="sunda-masuk mb-2" style={delay(4000)}>
                Undangan Pernikahan
              </p>
            )}
            <h1
              style={{ fontSize: nameSize(13, 8, 5), ...delay(4350) }}
              className="sunda-masuk font-sunda-tangan leading-[1.15] text-balance text-sunda-jati wrap-anywhere"
            >
              {names}
            </h1>
            {mainEvent && (
              <p className="sunda-masuk mt-2 font-semibold" style={delay(4600)}>
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
            )}
            <div
              className="sunda-masuk mt-[min(1.25rem,2.2svh)]"
              style={delay(4900)}
            >
              <ScrollHint className="text-sunda-jati" />
            </div>
          </>
        </BridgeScene>

        {!isShortOpening && (
          <section className="relative overflow-clip px-6 pt-20 pb-4 text-center md:pt-28">
            <p
              data-muncul="naik"
              className="mx-auto max-w-md text-lg text-balance whitespace-pre-line"
            >
              {opening}
            </p>
          </section>
        )}
        <section
          id="mempelai"
          tabIndex={-1}
          aria-label="Profil mempelai"
          className="mx-auto grid max-w-5xl gap-10 px-6 pt-8 pb-24  outline-none md:grid-cols-[1fr_auto_1fr] md:gap-8 md:pb-36"
        >
          <PersonProfile person={bride} />
          <p
            aria-hidden="true"
            data-muncul="naik"
            className="text-center font-sunda-tangan text-7xl leading-none text-sunda-emas md:self-center md:text-8xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-sunda-gading px-6 py-24 md:py-32">
            <div className="relative mx-auto max-w-xl">
              <Heading>Kisah kami</Heading>
              <ol className="relative mt-12">
                <span
                  aria-hidden="true"
                  className="garis-kisah absolute inset-y-2 left-[0.45rem] w-px bg-sunda-emas"
                />
                {invitation.loveStory.map((item) => (
                  <StoryEntry key={item.id} item={item} />
                ))}
              </ol>
            </div>
          </section>
        )}

        {mainEvent && (
          <section className="relative overflow-clip px-6 py-24 text-center md:py-32">
            <div className="relative">
              <Heading>Menuju hari bahagia</Heading>
              <p
                data-muncul="naik"
                style={delay(100)}
                className="mt-3 mb-8 font-semibold"
              >
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
              <Countdown
                target={mainEvent.startsAt}
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:items-center *:justify-center *:rounded-2xl *:py-4 *:border *:border-sunda-emas *:bg-white/95 md:gap-4"
                numberClassName="text-3xl leading-tight font-semibold tabular-nums text-sunda-jati data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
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
            className="relative overflow-clip bg-sunda-gading px-4 py-24 outline-none md:px-6 md:py-32"
          >
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full rounded-3xl border-4 border-white shadow-md shadow-sunda-jati/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunda-jati"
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
            className="bg-sunda-gading px-6 py-24 outline-none md:py-32"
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

        <footer className="px-6 py-28 text-center">
          <p
            data-muncul="naik"
            className="mx-auto max-w-md text-balance whitespace-pre-line wrap-anywhere"
          >
            {invitation.closingText}
          </p>
          <p
            data-muncul="naik"
            style={{ fontSize: nameSize(14, 12, 5), ...delay(150) }}
            className="mt-6 font-sunda-tangan leading-[1.15] text-balance text-sunda-jati wrap-anywhere"
          >
            {names}
          </p>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-sunda-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="border-t border-sunda-emas/50 bg-sunda-kertas/95 backdrop-blur-sm md:rounded-full md:border md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-sunda-jati after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-sunda-jati focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sunda-jati aria-current:font-bold aria-current:text-sunda-jati"
        />
      </OpeningGate>
    </div>
  );
}

function CoverTitle() {
  return (
    <div className="sampul-masuk" style={delay(200)}>
      <Lotus className="mx-auto w-20 lg:w-28" />
      <p className="mt-1 text-lg leading-tight font-semibold lg:mt-3 lg:text-2xl">
        Undangan Pernikahan
      </p>
    </div>
  );
}

/** Ukiran, awan, dan pemandangan sawah di belakang isi sampul. */
function CoverScenery() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Cloud className="top-[30%] -left-6 w-28 lg:top-[44%] lg:-left-10 lg:w-44" />
      <Cloud
        order={2}
        className="top-[27%] -right-6 w-28 -scale-x-100 lg:top-[9%] lg:right-[4%] lg:w-52"
      />
      <picture>
        <source media="(width < 64rem)" srcSet={`${ART}/sampul-sempit.webp`} />
        <img
          src={`${ART}/sampul-lebar.webp`}
          alt=""
          fetchPriority="high"
          className="absolute inset-x-0 bottom-[min(5vw,calc(38svh-69vw))] sm:bottom-[min(5vw,calc(48svh-69vw))] h-auto w-full lg:bottom-4"
        />
      </picture>
      <div className="sunda-tepi absolute inset-x-0 bottom-0" />
      <CarvedCorner
        shape="gapura"
        className="top-0 left-0 h-[min(72vw,28svh)] w-[50.3%] lg:hidden"
      />
      <CarvedCorner className="top-0 left-0 hidden w-[34%] lg:block" />
      <CarvedCorner
        shape="gapura"
        order={2}
        className="top-0 right-0 h-[min(72vw,28svh)] w-[50.3%] -scale-x-100 lg:hidden"
      />
    </div>
  );
}
