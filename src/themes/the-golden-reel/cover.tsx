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
  /** Dua foto kecil di pinggir */
  prints: string[];
  /** Bagian pembuka sebagai foto kecil ketiga, yang membesar saat dibuka */
  scene: ReactNode;
  /** Nama dan tanggal di langit */
  children: ReactNode;
  /** Nama tamu di bagian bawah foto */
  guest: ReactNode;
};

const PRINTS = ["cetak-kiri", "cetak-kanan"];

/**
 * Sampul kertas sobek dengan foto di baliknya. Saat dibuka, foto
 * di kanan dicopot dari selotipnya lalu membesar menjadi bagian pembuka.
 */
export function Cover({
  photoUrl,
  photoAlt,
  prints,
  scene,
  children,
  guest,
}: Props) {
  // Latar terbesar di layar, jadi diunduh sejak awal.
  preload(`${ART}/kertas.webp`, { as: "image" });
  // Di gambar bawaan langitnya luas, jadi bisa memenuhi sampul. Foto
  // pelanggan mulai di bawah tulisan, supaya wajahnya tidak tertutup.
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
            className="sampul-bunga top-[-2.5cqh] left-[max(-7vw,-2.5rem)] w-[min(31vw,24cqh)]"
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
          className="pointer-events-none absolute inset-x-0 -bottom-16 h-[24rem] overflow-clip"
        >
          <img
            src={`${ART}/sobek-bawah.webp`}
            alt=""
            className="sampul-kertas sampul-kertas-belakang"
          />
          <img
            src={`${ART}/sobek-bawah.webp`}
            alt=""
            className="sampul-kertas"
          />
          <FilmRibbon
            className="sampul-film"
            wave={0.22}
            cycles={0.75}
            speed={0.25}
          />
          <div className="sampul-rol">
            <Reel className="absolute -top-[72%] left-[22%] w-[92%] brightness-75" />
            <Reel className="absolute inset-0 [animation-direction:reverse]" />
          </div>
          <div className="sampul-teduh" />
        </div>
        <div className="sampul-sambutan">{guest}</div>
      </div>
      <div aria-hidden="true" className="adegan-bidang">
        <div className="adegan-cetak">
          <div>{scene}</div>
        </div>
        <div className="adegan-selotip" />
      </div>
      <div aria-hidden="true" className="sampul-butir" />
      <div aria-hidden="true" className="sampul-gelap" />
    </>
  );
}
