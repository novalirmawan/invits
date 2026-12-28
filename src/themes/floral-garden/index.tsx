import { Alex_Brush, Lora } from "next/font/google";
import Image from "next/image";
import type { CSSProperties } from "react";
import { GuestName } from "@/components/invitation/guest-name";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { ScrollHint } from "@/components/invitation/scroll-hint";
import { formatDate } from "@/lib/format-date";
import { getMainEvent, initial, longestWordLength } from "@/lib/invitation";
import type { ThemeProps } from "../types";
import { Bouquet } from "./bouquet";
import { GardenScene } from "./garden-scene";

const script = Alex_Brush({
  weight: "400",
  subsets: ["latin"],
  variable: "--huruf-taman-tangan",
});
const serif = Lora({ subsets: ["latin"], variable: "--huruf-taman-serif" });

const buttonClass =
  "efek-tekan inline-flex min-h-12 items-center justify-center rounded-full bg-taman-bata px-8 font-semibold text-taman-kertas transition duration-300 active:scale-[0.97] hover:bg-taman-tinta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-taman-bata";

/** Jeda sebelum animasi mulai, supaya elemen muncul berurutan */
const delay = (ms: number) => ({ "--tunda": `${ms}ms` }) as CSSProperties;

export function FloralGarden({ invitation, guestName }: ThemeProps) {
  const { bride, groom } = invitation;
  const mainEvent = getMainEvent(invitation);
  // Nama mengecil bila ada kata panjang atau layarnya pendek.
  const longestWord = longestWordLength(`${bride.nickname} ${groom.nickname}`);
  const nameWidth = Math.min(17, 150 / longestWord).toFixed(1);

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
          <div className="relative flex h-[42%] flex-col items-center justify-center px-6 pt-6 text-center">
            <span
              aria-hidden="true"
              className="taman-nama taman-masuk absolute inset-0 -z-10"
              style={delay(4100)}
            />
            <p className="taman-masuk" style={delay(4300)}>
              Undangan Pernikahan
            </p>
            <h1
              style={{ fontSize: `min(${nameWidth}vw, 9.5svh, 6rem)` }}
              className="font-taman-tangan leading-[1.05] text-taman-bata wrap-anywhere md:flex md:gap-[0.25em]"
            >
              <span className="taman-masuk block" style={delay(4450)}>
                {bride.nickname}
              </span>
              <span
                className="taman-masuk block text-[0.6em] text-taman-terakota md:self-center"
                style={delay(4600)}
              >
                &amp;
              </span>
              <span className="taman-masuk block" style={delay(4750)}>
                {groom.nickname}
              </span>
            </h1>
            {mainEvent && (
              <p className="taman-masuk mt-2 font-semibold" style={delay(5000)}>
                {formatDate(mainEvent.startsAt, mainEvent.timeZone)}
              </p>
            )}
          </div>
          <div
            className="taman-masuk mt-auto self-center pb-20 md:pb-24"
            style={delay(5400)}
          >
            <ScrollHint className="rounded-full bg-taman-kertas/90 px-5 pt-1.5 pb-1 text-taman-bata" />
          </div>
        </GardenScene>

        {invitation.openingText && (
          <section className="relative overflow-clip px-6 py-28 text-center md:py-36">
            <Bouquet shape="spray" onScroll className="mx-auto -mb-6 w-44" />
            <p
              data-muncul="naik"
              className="mx-auto max-w-md text-lg text-balance whitespace-pre-line"
            >
              {invitation.openingText}
            </p>
          </section>
        )}
        {/* Bagian lain menyusul di langkah F2. */}
        <p className="px-6 pb-40 text-center text-sm">
          Bagian mempelai, acara, dan lainnya sedang dibuat.
        </p>
      </OpeningGate>
    </div>
  );
}
