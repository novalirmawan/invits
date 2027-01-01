/* eslint-disable @next/next/no-img-element -- hiasan disusun berlapis */
import { preload } from "react-dom";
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
  // Di gambar bawaan langitnya luas, jadi bisa memenuhi sampul. Foto
  // pelanggan mulai di bawah tulisan, supaya wajahnya tidak tertutup.
  // Latar terbesar di layar, jadi diunduh sejak awal.
  preload(`${ART}/kertas.webp`, { as: "image" });
  const isOwnPhoto = photoUrl && !photoUrl.startsWith(ART);
  return (
    <>
      <div className="sampul-adegan pointer-events-none absolute inset-0 overflow-clip">
        <div aria-hidden="true" className="sampul-lembar">
          <img src={`${ART}/sobek-bawah.webp`} alt="" />
          <span />
        </div>
        <div
          className={`sampul-foto ${isOwnPhoto ? "sampul-foto-sendiri" : ""}`}
        >
          {isOwnPhoto ? (
            <Image
              src={photoUrl}
              alt={photoAlt}
              fill
              preload
              sizes="100vw"
              className="object-cover object-[50%_20%]"
            />
          ) : (
            <picture>
              <source
                media="(max-aspect-ratio: 1/1)"
                srcSet={`${ART}/padang-tegak.webp`}
              />
              <img
                src={`${ART}/padang-lebar.webp`}
                alt=""
                fetchPriority="high"
                className="size-full object-cover object-top max-aspect-square:object-bottom"
              />
            </picture>
          )}
        </div>
        <div aria-hidden="true">
          <div className="sampul-sisi" />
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
          <Blossoms
            startMs={300}
            className="sampul-bunga top-[-2.5cqh] left-[max(-5vw,-2rem)] w-[min(35vw,27cqh)]"
          />
          <div className="sampul-kamera">
            <Machine art="kamera" className="h-full" />
          </div>
        </div>
      </div>

      <div className="sampul-teks relative z-10 flex flex-col items-center px-6 text-center">
        {children}
      </div>

      <div className="sampul-bawah relative z-10 mt-auto w-full px-6 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-[18rem] -bottom-19 overflow-clip"
        >
          <img
            src={`${ART}/sobek-bawah.webp`}
            alt=""
            className="sampul-kertas sampul-kertas-belakang"
          />
          <FilmRibbon
            className="sampul-film"
            wave={0.28}
            cycles={0.75}
            speed={0.25}
          />
          <img
            src={`${ART}/sobek-bawah.webp`}
            alt=""
            className="sampul-kertas"
          />
          <div className="sampul-rol">
            <Reel className="absolute -top-[72%] left-[22%] w-[92%] brightness-75" />
            <Reel className="absolute inset-0 [animation-direction:reverse]" />
          </div>
          <div className="sampul-teduh" />
        </div>
        <div className="relative">{guest}</div>
      </div>
      <div aria-hidden="true" className="sampul-butir" />
      <div aria-hidden="true" className="sampul-gelap" />
    </>
  );
}
