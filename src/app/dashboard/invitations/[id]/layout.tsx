import Link from "next/link";
import { Suspense } from "react";
import { StepNav } from "@/components/dashboard/step-nav";
import { textLinkClass } from "@/components/form-styles";
import { getMyInvitation } from "@/lib/invitations";

type Props = LayoutProps<"/dashboard/invitations/[id]">;

export default function InvitationLayout({ children, params }: Props) {
  return (
    <>
      <Link href="/dashboard" className={textLinkClass}>
        Kembali
      </Link>
      <Suspense>
        <InvitationHeader params={params} />
      </Suspense>
      <Suspense
        fallback={
          <p role="status" className="mt-8">
            Memuat…
          </p>
        }
      >
        {children}
      </Suspense>
    </>
  );
}

async function InvitationHeader({ params }: Pick<Props, "params">) {
  const invitation = await getMyInvitation((await params).id);
  // Halamannya sendiri yang menampilkan "tidak ditemukan".
  if (!invitation) return null;
  return (
    <>
      <h1 className="mt-3 text-2xl font-semibold break-words">
        {invitation.title}
      </h1>
      <StepNav invitationId={invitation.id} />
    </>
  );
}
