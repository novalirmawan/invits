"use client";

import { ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import { demoUrl } from "@/data/landing";
import { useAccountStatus } from "./account-status";
import { outlineButton, solidButton } from "./styles";

const inlineLink =
  "inline-flex min-h-11 items-center font-medium text-invits-cokelat underline decoration-invits-taupe underline-offset-4 hover:decoration-current";

/** Pengguna yang kembali diarahkan ke undangannya, bukan ke formulir baru. */
export function HeroActions() {
  const { isSignedIn, hasInvitations, hasDraft } = useAccountStatus();
  const ownLabel = hasDraft ? "Lanjutkan Undangan Saya" : "Buka Undangan Saya";
  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href={hasInvitations ? "/dashboard" : "/undangan/baru"}
          className={solidButton}
        >
          {hasInvitations ? ownLabel : "Buat Undangan Sekarang"}
          <ArrowRight aria-hidden className="size-5" />
        </Link>
        <Link href={demoUrl("minimalis-elegan")} className={outlineButton}>
          <Play aria-hidden className="size-4.5" />
          Lihat Demo
        </Link>
      </div>
      {/* Tingginya dijaga supaya isi di bawahnya tidak bergeser. */}
      <div className="mt-3 flex min-h-17 flex-wrap items-center gap-x-1.5 max-sm:justify-center sm:min-h-11">
        {!isSignedIn && (
          <>
            <span className="text-invits-redup">
              Sudah pernah membuat undangan?
            </span>
            <Link href="/login" className={inlineLink}>
              Masuk untuk melanjutkan
            </Link>
          </>
        )}
        {hasInvitations && (
          <Link href="/undangan/baru" className={inlineLink}>
            Buat undangan baru
          </Link>
        )}
      </div>
    </>
  );
}
