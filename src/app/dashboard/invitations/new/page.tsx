import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BasicsForm } from "@/components/dashboard/basics-form";
import { textLinkClass } from "@/components/form-styles";
import { getCurrentUser } from "@/lib/current-user";
import { getCatalog } from "@/lib/invitations";
import { createInvitation } from "../actions";

export const metadata: Metadata = { title: "Undangan baru | Invits" };

export default function NewInvitationPage() {
  return (
    <>
      <Link href="/dashboard" className={textLinkClass}>
        Kembali
      </Link>
      <h1 className="mt-3 text-2xl font-semibold">Undangan baru</h1>
      <Suspense
        fallback={
          <p role="status" className="mt-8">
            Memuat…
          </p>
        }
      >
        <NewInvitation />
      </Suspense>
    </>
  );
}

async function NewInvitation() {
  await getCurrentUser();
  return <BasicsForm action={createInvitation} {...await getCatalog()} />;
}
