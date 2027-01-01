import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { brandClass } from "@/components/brand/fonts";
import { Logo } from "@/components/brand/logo";
import { LogoLoader } from "@/components/brand/logo-loader";
import { BasicsForm } from "@/components/dashboard/basics-form";
import {
  noticeClass,
  primaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { getCatalog, getMyInvitations } from "@/lib/invitations";
import { getPendingDraft } from "@/lib/pending-draft";
import { createClient } from "@/lib/supabase/server";
import { startInvitation } from "./actions";

export const metadata: Metadata = {
  title: "Buat Undangan | Invits",
  description:
    "Mulai buat undangan digital Anda: isi nama, lalu pilih tema dan musiknya. Gratis 3 hari.",
};

type Props = PageProps<"/undangan/baru">;

/** Terbuka untuk semua orang. Akun baru diminta saat isiannya disimpan. */
export default function NewInvitationPage({ searchParams }: Props) {
  return (
    <div className={`${brandClass} min-h-svh`}>
      <header className="border-b border-invits-garis">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <Suspense>
            <AccountLink />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
        <h1 className="font-invits-serif text-4xl leading-tight font-semibold text-invits-cokelat-tua">
          Undangan baru
        </h1>
        <p className="mt-1.5 text-invits-redup">
          Mulai dari sini. Semua pilihan ini bisa diubah lagi nanti.
        </p>
        <Suspense fallback={<LogoLoader />}>
          <NewInvitation searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function getIsSignedIn() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return Boolean(data?.claims);
}

async function AccountLink() {
  return (await getIsSignedIn()) ? (
    <Link href="/dashboard" className={textLinkClass}>
      Undangan Saya
    </Link>
  ) : (
    <Link href="/login" className={textLinkClass}>
      Masuk
    </Link>
  );
}

const notices = new Map([
  [
    "batas",
    "Akun Anda sudah punya 10 undangan, jadi isian ini belum tersimpan. Hapus undangan yang tidak dipakai, atau hubungi admin.",
  ],
  [
    "gagal",
    "Isian ini belum tersimpan. Periksa lagi, lalu tekan tombol di bawah.",
  ],
]);

/** Jalan kembali untuk yang sebenarnya ingin melanjutkan undangannya. */
async function UnfinishedInvitation() {
  const invitations = await getMyInvitations();
  // Yang paling baru dibuat ada di urutan pertama.
  const draft = invitations.find(({ status }) => status === "draft");
  if (!draft) return null;
  return (
    <>
      <section className="mt-6 rounded-3xl border border-invits-emas/50 bg-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold break-words">
            Undangan {draft.title} belum selesai
          </h2>
          <p className="mt-1 text-invits-redup">
            Isian Anda masih tersimpan dan bisa dilanjutkan kapan saja.
          </p>
          {invitations.length > 1 && (
            <Link href="/dashboard" className={textLinkClass}>
              Lihat semua undangan saya
            </Link>
          )}
        </div>
        <Link
          href={`/dashboard/invitations/${draft.id}`}
          className={`${primaryButtonClass} shrink-0 max-sm:mt-4 max-sm:w-full`}
        >
          Lanjutkan
          <span className="sr-only"> undangan {draft.title}</span>
        </Link>
      </section>
      <p className="mt-8 font-medium">Atau buat undangan lain:</p>
    </>
  );
}

async function NewInvitation({ searchParams }: Pick<Props, "searchParams">) {
  const [{ pesan, tema }, draft, catalog, isSignedIn] = await Promise.all([
    searchParams,
    getPendingDraft(),
    getCatalog(),
    getIsSignedIn(),
  ]);
  const notice = typeof pesan === "string" && notices.get(pesan);
  return (
    <>
      {notice && (
        <p role="status" className={`${noticeClass} mt-6 max-w-2xl`}>
          {notice}
        </p>
      )}
      {isSignedIn ? (
        <UnfinishedInvitation />
      ) : (
        <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-invits-redup">
          Sudah pernah membuat undangan?
          <Link href="/login" className={textLinkClass}>
            Masuk untuk melanjutkan
          </Link>
        </p>
      )}
      <BasicsForm
        // Isian yang baru disimpan harus menggantikan formulir yang lama.
        key={draft?.id ?? "kosong"}
        // Dari tombol "Gunakan Tema"
        initialThemeId={typeof tema === "string" ? tema : undefined}
        action={startInvitation}
        draft={draft?.values}
        createLabel={isSignedIn ? "Buat Undangan" : "Simpan & Lanjutkan"}
        {...catalog}
      />
    </>
  );
}
