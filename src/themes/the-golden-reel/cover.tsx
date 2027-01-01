/* eslint-disable @next/next/no-img-element -- hiasan disusun berlapis */
import Image from "next/image";
import type { ReactNode } from "react";
import { FilmRibbon } from "./film-ribbon";
import { ART, Blossoms, Dust, Machine, Reel } from "./ornaments";

type Props = {
  /** Kosong berarti pasangan di padang bawaan tema */
  photoUrl?: string;
  photoAlt: string;
  /** Tiga foto kecil di pinggir */
  prints: string[];
  /** Nama dan tanggal di langit */
  children: ReactNode;
  /** Nama tamu di kertas bawah */
  guest: ReactNode;
};

const PRINTS = ["cetak-kiri", "cetak-kanan", "cetak-bawah"];

/**
 * Sampul kertas sobek dengan foto di baliknya. Saat dibuka, kertasnya terbelah
 * ke atas dan ke bawah, lalu lampunya padam. Lanjutannya di CinemaScene.
 */
export function Cover({ photoUrl, photoAlt, prints, children, guest }: Props) {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 overflow-clip">
        <div className="sampul-foto">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={photoAlt}
              fill
              preload
              sizes="100vw"
              className="object-cover object-[50%_25%]"
            />
          ) : (
            <picture>
              <source
                media="(max-aspect-ratio: 3/4)"
                srcSet={`${ART}/padang-tegak.webp`}
              />
              <img
                src={`${ART}/padang-lebar.webp`}
                alt=""
                fetchPriority="high"
                className="size-full object-cover object-[50%_25%] max-aspect-3/4:object-bottom"
              />
            </picture>
          )}
        </div>
        <div aria-hidden="true">
          <div className="sampul-cahaya" />
          <Dust />
          <div className="sampul-pita sampul-pita-kiri" />
          <div className="sampul-pita sampul-pita-kanan" />
          {prints.map((url, index) => (
            <div key={index} className={`sampul-cetak ${PRINTS[index]}`}>
              <div>
                <span>
                  <img src={url} alt="" />
                </span>
              </div>
            </div>
          ))}
          <div className="sampul-atas">
            <img src={`${ART}/sobek-atas.webp`} alt="" />
            <Blossoms
              startMs={300}
              className="top-[-2cqh] left-[max(-4vw,-1.5rem)] w-[min(38vw,30cqh)]"
            />
          </div>
          <Machine art="kamera" className="sampul-kamera" />
        </div>
      </div>

      <div className="sampul-teks relative z-10 flex flex-col items-center px-6 text-center">
        {children}
      </div>

      <div className="sampul-bawah relative z-10 mt-auto w-full px-6 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-[12.25rem] -bottom-19 overflow-clip"
        >
          <div className="sampul-rol">
            <Reel className="absolute right-[18%] bottom-[38%] w-[68%] brightness-90" />
            <Reel className="absolute right-0 bottom-0 w-[78%] [animation-direction:reverse]" />
          </div>
          <img
            src={`${ART}/sobek-bawah.webp`}
            alt=""
            className="sampul-kertas"
          />
          <FilmRibbon
            className="sampul-film"
            wave={0.28}
            cycles={0.8}
            speed={0.25}
          />
        </div>
        <div className="relative">{guest}</div>
      </div>
      <div aria-hidden="true" className="sampul-gelap" />
    </>
  );
}
