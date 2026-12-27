import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoLoader } from "@/components/brand/logo-loader";
import { BasicsForm } from "@/components/dashboard/basics-form";
import { textLinkClass } from "@/components/form-styles";
import { requireUser } from "@/lib/current-user";
import { getCatalog } from "@/lib/invitations";
import { createInvitation } from "../actions";

export const metadata: Metadata = { title: "Undangan baru | Invits" };

export default function NewInvitationPage() {
  return (
    <>
      <Link href="/dashboard" className={`${textLinkClass} gap-1.5`}>
        <ArrowLeft aria-hidden className="size-4" />
        Kembali
      </Link>
      <h1 className="mt-2 font-invits-serif text-4xl leading-tight font-semibold text-invits-cokelat-tua">
        Undangan baru
      </h1>
      <p className="mt-1.5 text-invits-redup">
        Semua pilihan ini bisa diubah lagi nanti.
      </p>
      <Suspense fallback={<LogoLoader />}>
        <NewInvitation />
      </Suspense>
    </>
  );
}

async function NewInvitation() {
  await requireUser();
  return <BasicsForm action={createInvitation} {...await getCatalog()} />;
}
