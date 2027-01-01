/* eslint-disable @next/next/no-img-element -- potongan amplop disusun berlapis */
import type { ReactNode } from "react";
import { ART, Roses } from "./ornaments";

type Props = {
  /** Inisial pasangan, contoh ["R", "B"] */
  initials: [string, string];
  /** Tulisan di badan amplop, di bawah segel */
  children: ReactNode;
};

/**
 * Sampul berbentuk amplop beludru. Saat dibuka, segelnya lepas, tutupnya
 * terangkat, lalu kartu di dalamnya keluar dan membesar menjadi tirai yang
 * sama dengan tirai di HallScene. Urutan waktunya ada di theme.css.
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
        className="romansa-kartu pointer-events-none absolute inset-0 z-2"
      >
        <ClosedCurtains />
        <div className="romansa-kertas">
          <Monogram initials={initials} className="text-romansa-marun" />
        </div>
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
              className="absolute inset-x-0 bottom-0 h-3/5 w-full"
            />
            <Roses className="right-[-15%] bottom-[1%] w-[38%] -scale-x-100 md:right-[-26%] md:w-[46%]" />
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
                <div className="relative flex h-[84%] flex-col items-center justify-center pt-[3%]">
                  <p
                    lang="en"
                    className="text-[min(0.95rem,2.3svh)] tracking-[0.28em] text-romansa-emas-muda uppercase"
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
              <Roses
                startMs={200}
                className="top-[-5%] left-[-15%] w-[36%] md:left-[-24%] md:w-[44%]"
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

/** Dipakai kartu di amplop dan pembuka, jadi peralihannya tidak terlihat. */
export function ClosedCurtains() {
  return (
    <>
      <div className="romansa-tirai romansa-tirai-kiri" />
      <div className="romansa-tirai romansa-tirai-kanan" />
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
      <span>{first}</span>
      <span className="text-[0.55em]">&amp;</span>
      <span>{second}</span>
    </div>
  );
}
