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
import { Butterfly } from "./butterfly";
import {
  ArchFrame,
  ART,
  Branch,
  Carving,
  Cloud,
  delay,
  Divider,
  Flowers,
  Lantern,
  Lotus,
  SceneImage,
} from "./ornaments";
import { OrnamentWatcher } from "./ornament-watcher";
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
  // Kata penutup yang panjang tidak muat di cahaya jembatan.
  const isLongClosing = invitation.closingText.length > SHORT_OPENING;

  return (
    <div
      data-tema="tradisional-sunda"
      className={`${script.variable} ${serif.variable} bg-sunda-kertas font-sunda-serif text-base leading-relaxed text-sunda-tinta`}
    >
      <OpeningGate
        coverClassName="bg-sunda-kertas"
        coverOpenClassName="opacity-0 duration-1000"
        buttonClassName={`${buttonClass} sampul-masuk tombol-buka z-10 mb-[min(7rem,14svh)] pendek:max-lg:mb-[4svh] [--tunda:900ms] lg:-mt-[9svh] lg:mb-[26svh] lg:ml-[calc(min(62svh,34rem)*0.75+5rem)]`}
        musicUrl={invitation.music?.url}
        musicButtonClassName="border border-sunda-emas bg-sunda-kertas text-sunda-jati focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sunda-jati"
        cover={
          <>
            <CoverScenery />
            <div className="relative flex w-full max-w-6xl flex-col items-center gap-x-16 px-6 pt-[min(6rem,10svh)] pb-[min(1.25rem,2.4svh)] text-center pendek:max-lg:pt-3 lg:grid lg:grid-cols-[auto_1fr] lg:gap-x-20 lg:px-16 lg:pt-8">
              <div className="lg:hidden">
                <CoverTitle />
              </div>
              <div className="relative my-[min(1.5rem,2.6svh)] h-[min(33svh-0.75*var(--bar-demo,0px),24rem)] pendek:max-lg:absolute pendek:max-lg:top-[14svh] pendek:max-lg:left-[7vw] pendek:max-lg:my-0 pendek:max-lg:h-[56svh] lg:my-0 lg:h-[min(62svh,34rem)]">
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
                <Flowers className="-bottom-[9%] -left-[24%] w-[58%]" />
                <Flowers
                  order={2}
                  className="-right-[24%] -bottom-[9%] w-[58%] -scale-x-100"
                />
                <Butterfly
                  route="sampul"
                  className="right-[-14%] bottom-[24%] w-[19%]"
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
                  className="sunda-masuk mx-auto max-w-[16.5rem] text-balance whitespace-pre-line md:max-w-none pendek:max-w-none"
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
          className="relative overflow-clip px-6 pt-20 pb-24 outline-none md:pt-32 md:pb-36"
        >
          <Branch
            onScroll
            className="top-3 -right-6 w-36 lg:top-10 lg:right-0 lg:w-72"
          />
          <Branch
            onScroll
            order={1}
            className="top-3 -left-6 w-36 -scale-x-100 lg:top-10 lg:left-0 lg:w-72"
          />
          <Cloud
            onScroll
            className="top-[46%] -left-8 w-32 md:top-auto md:bottom-[8%] md:left-[4%] md:w-48"
          />
          <Cloud
            onScroll
            order={2}
            className="top-[52%] -right-8 w-28 -scale-x-100 md:top-auto md:right-[5%] md:bottom-[14%] md:w-44"
          />
          <div className="relative mx-auto grid max-w-5xl gap-12 md:grid-cols-[1fr_auto_1fr] md:gap-8">
            <PersonProfile person={bride} />
            <p
              aria-hidden="true"
              data-muncul="naik"
              className="text-center font-sunda-tangan text-7xl leading-none text-sunda-emas md:self-center md:text-8xl"
            >
              &amp;
            </p>
            <PersonProfile person={groom} />
          </div>
          <Butterfly
            onScroll
            route="pagar"
            className="top-[30%] right-[7%] w-10 md:top-[80%] md:right-[48%] md:w-12"
          />
          <Butterfly
            onScroll
            route="dahan"
            color="biru"
            order={1}
            className="right-[14%] bottom-[24%] w-9 md:right-[24%] md:bottom-[62%] md:w-11"
          />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-sunda-gading px-6 pt-24 pb-44 md:pt-32 lg:pb-32">
            <Lantern
              onScroll
              className="top-14 left-[4%] w-9 md:top-20 md:left-[14%] md:w-16"
            />
            <Lantern
              onScroll
              order={1}
              className="top-14 right-[4%] w-9 md:top-20 md:right-[14%] md:w-16"
            />
            <Branch
              onScroll
              className="-right-10 bottom-4 w-44 lg:right-0 lg:bottom-16 lg:w-72"
            />
            <Butterfly
              onScroll
              route="pagar"
              color="putih"
              className="right-[34%] bottom-10 w-9 md:bottom-[30%] md:right-[16%] md:w-12"
            />
            <div className="relative mx-auto max-w-xl">
              <Heading>Kisah kami</Heading>
              <ol className="relative mt-12">
                <span
                  aria-hidden="true"
                  className="garis-kisah absolute inset-y-2 left-5 w-px bg-sunda-emas"
                />
                {invitation.loveStory.map((item) => (
                  <StoryEntry key={item.id} item={item} />
                ))}
              </ol>
            </div>
          </section>
        )}

        {mainEvent && (
          <section className="relative overflow-clip px-6 pt-24 pb-[62vw] text-center md:pt-32 lg:pb-[34vw]">
            <Cloud
              onScroll
              className="top-10 -left-6 w-28 lg:top-24 lg:left-[8%] lg:w-52"
            />
            <Cloud
              onScroll
              order={2}
              className="top-16 -right-8 w-28 -scale-x-100 lg:top-40 lg:right-[8%] lg:w-44"
            />
            <RiceFields />
            <Butterfly
              onScroll
              route="atap"
              className="bottom-[34vw] left-[22%] w-10 md:bottom-[24vw] md:w-12"
            />
            <Butterfly
              onScroll
              route="dahan"
              color="biru"
              order={1}
              className="right-[30%] bottom-[40vw] w-9 md:bottom-[28vw] md:w-11"
            />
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
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:items-center *:justify-center *:rounded-2xl *:py-4 *:border *:border-sunda-emas *:bg-sunda-jati *:text-sunda-kertas *:shadow-md *:shadow-sunda-jati/25 md:gap-4"
                numberClassName="text-3xl leading-tight font-semibold tabular-nums data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
                labelClassName="text-sm"
              />
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section
            id="acara"
            tabIndex={-1}
            className="relative overflow-clip px-6 pt-28 pb-24 outline-none md:py-36"
          >
            <Branch
              onScroll
              className="top-2 -right-12 w-36 lg:top-16 lg:right-0 lg:w-72"
            />
            <Branch
              onScroll
              order={1}
              className="top-2 -left-12 w-36 -scale-x-100 lg:top-16 lg:left-0 lg:w-72"
            />
            <Heading>Waktu &amp; tempat</Heading>
            <ul className="relative mx-auto mt-12 flex max-w-5xl flex-wrap justify-center gap-8 *:w-full *:max-w-sm md:gap-10">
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
            className="relative overflow-clip bg-sunda-gading px-4 pt-24 pb-40 outline-none md:px-6 md:py-32"
          >
            <Lantern
              onScroll
              className="top-12 left-[7%] w-9 md:top-16 md:left-[18%] md:w-14"
            />
            <Lantern
              onScroll
              order={1}
              className="top-12 right-[7%] w-9 md:top-16 md:right-[18%] md:w-14"
            />
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full rounded-3xl border-4 border-white shadow-md shadow-sunda-jati/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunda-jati"
              />
            </div>
            <Flowers
              onScroll
              className="-bottom-4 -left-8 w-36 md:left-0 md:w-52"
            />
            <Flowers
              onScroll
              order={2}
              className="-right-8 -bottom-4 w-36 -scale-x-100 md:right-0 md:w-52"
            />
            <Butterfly
              onScroll
              route="sampul"
              className="bottom-20 left-[18%] w-10 md:bottom-28 md:left-[9%] md:w-14"
            />
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          className="relative overflow-clip px-4 py-24 outline-none md:py-32"
        >
          <Cloud
            onScroll
            className="top-8 -left-8 w-28 lg:top-32 lg:left-[8%] lg:w-52"
          />
          <Cloud
            onScroll
            order={2}
            className="top-52 -right-10 w-28 -scale-x-100 lg:top-72 lg:right-[8%] lg:w-48"
          />
          <Heading>Konfirmasi kehadiran</Heading>
          <div className="relative mx-auto mt-20 max-w-xl">
            <div
              data-muncul="naik"
              style={delay(150)}
              className="rounded-[2rem] border border-sunda-emas/60 bg-white px-5 pt-8 pb-10 md:pt-14 shadow-lg shadow-sunda-jati/10 md:px-10"
            >
              <Rsvp
                guestName={guestName}
                source={rsvp}
                classNames={rsvpClassNames}
              />
            </div>
            <Flowers
              onScroll
              className="-top-16 -left-3 w-28 md:-left-12 md:w-40"
            />
            <Flowers
              onScroll
              order={2}
              className="-top-16 -right-3 w-28 -scale-x-100 md:-right-12 md:w-40"
            />
            <Butterfly
              onScroll
              route="sampul"
              color="biru"
              className="-top-20 right-[20%] w-10 md:right-[8%] md:-top-24 md:w-12"
            />
          </div>
        </section>

        {invitation.gifts.length > 0 && (
          <section
            id="hadiah"
            tabIndex={-1}
            className="relative overflow-clip bg-sunda-gading px-6 py-24 outline-none md:py-32"
          >
            <Branch
              onScroll
              className="top-3 -right-10 w-36 lg:top-16 lg:right-0 lg:w-64"
            />
            <Branch
              onScroll
              order={1}
              className="top-3 -left-10 w-36 -scale-x-100 lg:top-16 lg:left-0 lg:w-64"
            />
            <Heading>Amplop digital</Heading>
            <p
              data-muncul="naik"
              style={delay(100)}
              className="mx-auto mt-4 max-w-md text-center text-balance"
            >
              Doa Anda sudah lebih dari cukup. Jika ingin mengirim tanda kasih,
              silakan melalui pilihan berikut.
            </p>
            <ul className="relative mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-5 *:w-full *:max-w-sm md:*:w-80">
              {invitation.gifts.map((gift, index) => (
                <GiftCard key={gift.id} gift={gift} index={index} />
              ))}
            </ul>
          </section>
        )}

        <footer className="sunda-penutup relative isolate flex flex-col items-center overflow-clip bg-sunda-gading text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <SceneImage name="akhir" isLazy />
            <Butterfly
              onScroll
              route="atap"
              color="biru"
              className="top-[28%] left-[22%] w-10 md:left-[30%]"
            />
            <Butterfly
              onScroll
              route="dahan"
              color="putih"
              order={1}
              className="top-[22%] right-[16%] w-9 md:right-[20%]"
            />
            <Lantern
              onScroll
              className="top-[13%] left-[15%] w-7 md:top-[14%] md:left-[13%] md:w-14"
            />
            <Lantern
              onScroll
              order={1}
              className="top-[13%] right-[15%] w-7 md:top-[14%] md:right-[13%] md:w-14"
            />
            <Carving onScroll shape="atas" className="top-0 md:-top-[17vw]" />
            <Carving
              onScroll
              shape="bawah"
              className="bottom-0 md:-bottom-[10vw]"
            />
          </div>
          <div className="relative w-full max-w-xl px-8">
            <div aria-hidden="true" className="sunda-cahaya" />
            <p
              data-muncul="naik"
              className={`mx-auto max-w-md text-balance whitespace-pre-line wrap-anywhere ${isLongClosing ? "rounded-3xl border border-sunda-emas/60 bg-sunda-kertas/95 px-5 py-6" : ""}`}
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
          </div>
          <Flowers
            onScroll
            className="bottom-[7%] -left-[8%] w-[32%] md:-left-[3%] md:w-[19%]"
          />
          <Flowers
            onScroll
            order={2}
            className="-right-[8%] bottom-[7%] w-[32%] -scale-x-100 md:-right-[3%] md:w-[19%]"
          />
          <Butterfly
            onScroll
            route="hinggap"
            className="bottom-[16%] left-[12%] w-11 md:bottom-[24%] md:left-[8%] md:w-14"
          />
        </footer>
        <OrnamentWatcher />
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

/** Sawah dan rumah panggung dari sampul, di bawah hitung mundur. */
function RiceFields() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0"
    >
      <picture>
        <source media="(width < 64rem)" srcSet={`${ART}/sampul-sempit.webp`} />
        <img
          src={`${ART}/sampul-lebar.webp`}
          alt=""
          loading="lazy"
          className="h-auto w-full"
        />
      </picture>
      <div className="sunda-tepi absolute inset-x-0 -bottom-4" />
    </div>
  );
}

function CoverTitle() {
  return (
    <div className="sampul-masuk" style={delay(200)}>
      <Lotus className="mx-auto w-20 pendek:max-lg:hidden lg:w-28" />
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
          className="absolute inset-x-0 bottom-[min(-5vw,calc(30svh-58vw))] pendek:max-lg:-bottom-[51vw] h-auto w-full lg:bottom-0"
        />
      </picture>
      <div className="sunda-tepi absolute inset-x-0 bottom-0" />
      <Carving
        shape="atas"
        className="top-0 max-lg:landscape:-top-[26vw] lg:-top-[17vw] lg:[clip-path:inset(-100%_50%_-100%_-100%)]"
      />
    </div>
  );
}
