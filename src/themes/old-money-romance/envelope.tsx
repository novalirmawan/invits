/* eslint-disable @next/next/no-img-element -- potongan amplop disusun berlapis */
import type { ReactNode } from "react";
import { HouseView } from "./house-view";
import { ART, Petals, Roses } from "./ornaments";

type Props = {
  /** Inisial pasangan, contoh ["R", "B"] */
  initials: [string, string];
  /** Tulisan di badan amplop, di bawah segel */
  children: ReactNode;
};

/**
 * Sampul berbentuk amplop beludru. Saat dibuka, segelnya lepas, tutupnya
 * terangkat, lalu kartu bergambar rumah keluar dan membesar sampai menutup
 * layar. Letak rumahnya sama dengan di HallScene, jadi peralihannya menyatu.
 * Urutan waktunya ada di theme.css.
 */
export function Envelope({ initials, children }: Props) {
  return (
    <>
      <div
        aria-hidden="true"
        className="romansa-beludru pointer-events-none absolute inset-0 overflow-clip"
      >
        <div className="romansa-lapis romansa-jatuh">
          <div className="romansa-amplop romansa-amplop-badan">
            <img src={`${ART}/amplop.webp`} alt="" className="size-full" />
            <div className="romansa-cahaya" />
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="romansa-kartu pointer-events-none absolute inset-x-0 z-2"
      >
        <HouseView />
        <div className="romansa-bingkai" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-3 overflow-clip"
      >
        <div className="romansa-lapis romansa-jatuh">
          <div className="romansa-amplop">
            <img
              src={`${ART}/saku.webp`}
              alt=""
              className="absolute inset-x-0 bottom-0 h-[59.35%] w-full"
            />
            <Roses
              startMs={500}
              className="right-[-5%] bottom-[-1%] w-[36%] -scale-100 md:right-[-22%] md:w-[54%]"
            />
          </div>
        </div>
      </div>

      <div className="romansa-isi romansa-jatuh relative z-4 flex flex-1 flex-col items-center px-6 text-center">
        {children}
      </div>

      <div className="pointer-events-none absolute inset-0 z-5 overflow-clip romansa-depan">
        <div className="romansa-lapis romansa-jatuh">
          <div className="romansa-amplop">
            <div className="romansa-tutup">
              <div className="romansa-tutup-depan">
                <img
                  src={`${ART}/tutup.webp`}
                  alt=""
                  className="absolute inset-0 size-full"
                />
                <div className="relative flex h-[84%] flex-col items-center justify-center pt-[9%]">
                  <p
                    lang="en"
                    className="text-[min(0.8rem,2cqh)] tracking-[0.28em] text-romansa-emas-muda uppercase"
                  >
                    The Wedding of
                  </p>
                  <Monogram
                    initials={initials}
                    hasWreath
                    className="mt-[2%] text-romansa-emas-muda"
                  />
                </div>
              </div>
              <div className="romansa-tutup-belakang">
                <img
                  src={`${ART}/tutup.webp`}
                  alt=""
                  className="size-full -scale-y-100"
                />
              </div>
            </div>
            <div className="romansa-jatuh-mawar">
              <Petals startMs={1500} />
              <Roses
                startMs={200}
                className="top-[-1%] left-[-5%] w-[35%] md:left-[-22%] md:w-[52%]"
              />
            </div>
            <div aria-hidden="true" className="romansa-segel">
              <img src={`${ART}/segel.webp`} alt="" width={300} height={300} />
              <span />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Monogram({
  initials: [first, second],
  hasWreath,
  className,
}: {
  initials: [string, string];
  hasWreath?: boolean;
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`romansa-monogram font-romansa-tangan ${className}`}
    >
      {hasWreath && (
        <img
          src={`${ART}/daun.webp`}
          alt=""
          className="absolute inset-0 size-full object-contain"
        />
      )}
      {/* Lebih kecil dari daunnya, supaya huruf lebar seperti M tetap lega. */}
      <span className="flex items-center text-[0.58em]">
        <span>{first}</span>
        <span className="mx-[0.06em] text-[0.55em]">&amp;</span>
        <span>{second}</span>
      </span>
    </div>
  );
}
