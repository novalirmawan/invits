import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { brandClass } from "@/components/brand/fonts";
import { Logo } from "@/components/brand/logo";
import { LogoLoader } from "@/components/brand/logo-loader";
import { BasicsForm } from "@/components/dashboard/basics-form";
import { noticeClass, textLinkClass } from "@/components/form-styles";
import { getCatalog } from "@/lib/invitations";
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
      Dashboard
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
