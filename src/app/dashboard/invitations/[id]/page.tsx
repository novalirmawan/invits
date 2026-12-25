import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BasicsForm } from "@/components/dashboard/basics-form";
import { textLinkClass } from "@/components/form-styles";
import { getCatalog, getMyInvitation } from "@/lib/invitations";
import { updateBasics } from "../actions";

export const metadata: Metadata = { title: "Edit undangan | Invits" };

type Props = PageProps<"/dashboard/invitations/[id]">;

export default function EditInvitationPage(props: Props) {
  return (
    <>
      <Link href="/dashboard" className={textLinkClass}>
        Kembali
      </Link>
      <Suspense
        fallback={
          <p role="status" className="mt-3">
            Memuat…
          </p>
        }
      >
        <EditInvitation {...props} />
      </Suspense>
    </>
  );
}

async function EditInvitation({ params, searchParams }: Props) {
  const [{ id }, { baru }] = await Promise.all([params, searchParams]);
  const invitation = await getMyInvitation(id);
  if (!invitation) notFound();

  return (
    <>
      <h1 className="mt-3 text-2xl font-semibold break-words">
        {invitation.title}
      </h1>
      {baru !== undefined && (
        <p role="status" className="mt-5 rounded-lg bg-minimalis-kabut p-4">
          Undangan berhasil dibuat dan tersimpan sebagai draf. Hanya Anda yang
          bisa melihatnya.
        </p>
      )}
      <BasicsForm
        key={invitation.id}
        action={updateBasics.bind(null, invitation.id)}
        invitation={invitation}
        {...await getCatalog(invitation)}
      />
    </>
  );
}
