import { Alex_Brush, Lora } from "next/font/google";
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
import { Bouquet } from "./bouquet";
import { CarvedPanel } from "./carved-panel";
import { GardenScene } from "./garden-scene";
import {
  buttonClass,
  delay,
  EventCard,
  FlowerWall,
  GardenView,
  GiftCard,
  Heading,
  outlineButtonClass,
  PersonProfile,
  StoryEntry,
} from "./sections";

const script = Alex_Brush({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-taman-tangan",
});
const serif = Lora({ subsets: ["latin"], variable: "--huruf-taman-serif" });

const rsvpClassNames = {
  heading: "font-taman-tangan text-4xl text-taman-bata",
  field:
    "rounded-xl border border-taman-bata/60 bg-white focus-visible:outline-2 focus-visible:outline-taman-bata",
  option:
    "rounded-xl border border-taman-bata/60 bg-white has-checked:border-taman-bata has-checked:bg-taman-bata has-checked:text-taman-kertas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-taman-bata",
  note: "rounded-xl bg-taman-embun",
  button: buttonClass,
  secondaryButton: outlineButtonClass,
  wish: "border-t border-taman-emas/50",
  check: "bg-taman-embun text-taman-daun",
};

export function FloralGarden({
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
  const nameWidth = Math.min(17, 150 / longestWord).toFixed(1);

  // Di dalam panel, ruangnya lebih sempit daripada di sampul.
  const nameSize = `min(${Math.min(16, 160 / longestWord).toFixed(1)}vw, 9svh, 4.5rem, ${(50 / longestWord).toFixed(2)}rem)`;

  return (
    <div
      data-tema="floral-garden"
      className={`${script.variable} ${serif.variable} bg-taman-kertas font-taman-serif text-base leading-relaxed text-taman-tinta`}
    >
      <OpeningGate
        coverClassName="bg-taman-kertas"
        coverOpenClassName="opacity-0 duration-1000"
        buttonClassName={`${buttonClass} sampul-masuk tombol-buka z-10 mb-[min(3rem,5svh)] [--tunda:900ms]`}
        musicUrl={invitation.music?.url}
        musicButtonClassName="border border-taman-emas bg-taman-kertas text-taman-bata focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-taman-bata"
        cover={
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <Bouquet
                shape="corner"
                className="absolute -top-8 -left-10 w-44 md:w-88"
              />
              <Bouquet
                shape="corner"
                startMs={150}
                className="absolute -top-8 -right-10 w-44 -scale-x-100 md:w-88"
              />
              <Bouquet
                shape="corner"
                startMs={300}
                className="absolute -bottom-10 -left-12 w-44 -scale-y-100 md:w-88"
              />
              <Bouquet
                shape="corner"
                startMs={450}
                className="absolute -right-12 -bottom-10 w-44 -scale-100 md:w-88"
              />
            </div>
            <div className="relative w-full max-w-2xl px-8 pt-[min(3.5rem,6svh)] pb-[min(1.75rem,3svh)] text-center">
              <div className="relative mx-auto mb-[min(2.5rem,4.5svh)] aspect-3/4 h-[min(31svh,24rem)]">
                <span
                  aria-hidden="true"
                  className="absolute -inset-2.5 rounded-[50%] border border-taman-emas"
                />
                <div className="sampul-foto flex size-full items-center justify-center overflow-hidden rounded-[50%] border-4 border-white bg-white shadow-lg shadow-taman-bata/20">
                  {invitation.coverPhotoUrl ? (
                    <Image
                      src={invitation.coverPhotoUrl}
                      alt=""
                      width={400}
                      height={533}
                      preload
                      className="size-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="font-taman-tangan text-[min(3.75rem,6.5svh)] whitespace-nowrap text-taman-bata"
                    >
                      {initial(bride.nickname)} &amp; {initial(groom.nickname)}
                    </span>
                  )}
                </div>
                <Bouquet
                  shape="spray"
                  startMs={600}
                  className="absolute -bottom-[22%] left-1/2 w-[86%] -translate-x-1/2"
                />
              </div>
              <p className="sampul-masuk" style={delay(200)}>
                Undangan Pernikahan
              </p>
              <h1
                style={{
                  fontSize: `min(${nameWidth}vw, 9svh, 5rem)`,
                  ...delay(350),
                }}
                className="sampul-masuk mt-1 font-taman-tangan leading-[1.15] text-balance text-taman-bata wrap-anywhere"
              >
                {bride.nickname} &amp; {groom.nickname}
              </h1>
              <div className="sampul-masuk mt-4" style={delay(600)}>
                <p className="text-sm">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                <p className="mt-1 text-xl leading-snug font-semibold wrap-anywhere">
                  <GuestName guestName={guestName} />
                </p>
              </div>
            </div>
          </>
        }
      >
        <GardenScene>
          <p className="taman-masuk" style={delay(10700)}>
            Undangan Pernikahan
          </p>
          <h1
            style={{ fontSize: nameSize }}
            className="mt-3 max-w-full font-taman-tangan leading-[1.15] text-taman-bata wrap-anywhere"
          >
            <span className="taman-masuk block" style={delay(10950)}>
              {bride.nickname}
            </span>
            <span
              className="taman-masuk block text-[max(0.6em,1.75rem)] text-taman-terakota"
              style={delay(11150)}
            >
              &amp;
            </span>
            <span className="taman-masuk block" style={delay(11350)}>
              {groom.nickname}
            </span>
          </h1>
          {mainEvent && (
            <p className="taman-masuk mt-4 font-semibold" style={delay(11600)}>
              {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
            </p>
          )}
          <div
            className="taman-masuk mt-[min(2.5rem,4svh)]"
            style={delay(11900)}
          >
            <ScrollHint className="text-taman-bata" />
          </div>
        </GardenScene>

        {invitation.openingText && (
          <section className="relative overflow-clip px-6 pt-24 pb-12 text-center md:pt-32">
            <Bouquet
              shape="spray"
              onScroll
              className="relative mx-auto -mb-8 w-48"
            />
            <p
              data-muncul="naik"
              className="mx-auto max-w-md text-lg text-balance whitespace-pre-line"
            >
              {invitation.openingText}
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
            className="text-center font-taman-tangan text-7xl leading-none text-taman-terakota md:self-center md:text-8xl"
          >
            &amp;
          </p>
          <PersonProfile person={groom} />
        </section>

        {invitation.loveStory.length > 0 && (
          <section className="relative overflow-clip bg-taman-embun px-6 py-24 md:py-32">
            <SideBouquets />
            <div className="relative mx-auto max-w-xl">
              <Heading>Kisah kami</Heading>
              <ol className="relative mt-12">
                <span
                  aria-hidden="true"
                  className="garis-kisah absolute inset-y-2 left-6 w-px bg-taman-emas"
                />
                {invitation.loveStory.map((item, index) => (
                  <StoryEntry key={item.id} item={item} index={index} />
                ))}
              </ol>
            </div>
          </section>
        )}

        {mainEvent && (
          <section className="relative overflow-clip px-6 pt-24 pb-[92vw] text-center md:pt-32 md:pb-[34rem]">
            <GardenView />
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
                className="mx-auto grid max-w-md grid-cols-4 gap-2 *:aspect-3/4 *:items-center *:justify-center *:rounded-[50%] *:border *:border-taman-emas *:bg-white/95 md:gap-4"
                numberClassName="text-3xl leading-tight font-semibold tabular-nums text-taman-bata data-panjang:text-xl md:text-4xl md:data-panjang:text-3xl"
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
            className="relative overflow-clip bg-taman-embun px-4 py-24 outline-none md:px-6 md:py-32"
          >
            <SideBouquets />
            <div className="relative mx-auto max-w-5xl">
              <Heading>Galeri</Heading>
              <Gallery
                items={invitation.gallery}
                className="galeri-kisi mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
                imageSizes="(min-width: 768px) 640px, 100vw"
                itemClassName="h-full rounded-3xl border-4 border-white shadow-md shadow-taman-bata/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taman-bata"
              />
            </div>
          </section>
        )}

        <section
          id="rsvp"
          tabIndex={-1}
          className="mx-auto max-w-xl px-6 py-24 outline-none md:py-32"
        >
          <Bouquet
            shape="spray"
            onScroll
            className="relative mx-auto -mt-8 -mb-8 w-44"
          />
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
            className="bg-taman-embun px-6 py-24 outline-none md:py-32"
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

        <footer className="relative flex min-h-svh items-center overflow-clip py-16">
          <FlowerWall />
          <CarvedPanel
            onScroll
            className="relative mx-auto flex min-h-[min(34rem,75svh)] py-28"
          >
            <p
              data-muncul="naik"
              style={delay(900)}
              className="max-w-xs text-balance whitespace-pre-line wrap-anywhere"
            >
              {invitation.closingText}
            </p>
            <p
              data-muncul="naik"
              style={{ fontSize: nameSize, ...delay(1100) }}
              className="mt-6 max-w-full font-taman-tangan leading-[1.15] text-taman-bata wrap-anywhere"
            >
              <span className="block">{bride.nickname}</span>
              <span className="block text-[max(0.6em,1.75rem)] text-taman-terakota">
                &amp;
              </span>
              <span className="block">{groom.nickname}</span>
            </p>
          </CarvedPanel>
        </footer>
        {beforeCredit}
        <Credit className="" logoClassName="text-taman-emas" />

        <SectionNav
          sections={getSections(invitation)}
          className="border-t border-taman-emas/50 bg-taman-kertas/95 backdrop-blur-sm md:rounded-full md:border md:px-4"
          itemClassName="relative transition duration-300 after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-taman-bata after:transition-transform after:duration-500 active:scale-90 aria-current:after:scale-x-100 hover:text-taman-bata focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-taman-bata aria-current:font-bold aria-current:text-taman-bata"
        />
      </OpeningGate>
    </div>
  );
}

/** Buket di sudut atas bagian berlatar hijau. */
function SideBouquets() {
  return (
    <>
      <Bouquet
        shape="corner"
        onScroll
        className="absolute -top-8 -left-10 w-36 md:w-72"
      />
      <Bouquet
        shape="corner"
        onScroll
        startMs={150}
        className="absolute -top-8 -right-10 w-36 -scale-x-100 md:w-72"
      />
    </>
  );
}
