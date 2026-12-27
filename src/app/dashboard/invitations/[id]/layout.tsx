import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { StepNav } from "@/components/dashboard/step-nav";
import { textLinkClass } from "@/components/form-styles";
import { getEditProgress } from "@/lib/edit-progress";
import { describeStatus, getLiveStatus } from "@/lib/invitation-status";
import { getMyInvitation } from "@/lib/invitations";

type Props = LayoutProps<"/dashboard/invitations/[id]">;

export default function InvitationLayout({ children, params }: Props) {
  return (
    <>
      <Link href="/dashboard" className={`${textLinkClass} gap-1.5`}>
        <ArrowLeft aria-hidden className="size-4" />
        Kembali
      </Link>
      <Suspense>
        <InvitationHeader params={params} />
      </Suspense>
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <Suspense>
          <InvitationMenu params={params} />
        </Suspense>
        <div className="min-w-0 lg:col-start-2">
          <Suspense
            fallback={
              <p role="status" className="mt-8">
                Memuat…
              </p>
            }
          >
            {children}
          </Suspense>
        </div>
      </div>
    </>
  );
}

// Halamannya sendiri yang menampilkan "tidak ditemukan".

async function InvitationHeader({ params }: Pick<Props, "params">) {
  const invitation = await getMyInvitation((await params).id);
  if (!invitation) return null;
  const now = new Date().getTime();
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 className="min-w-0 font-invits-serif text-4xl leading-tight font-semibold break-words text-invits-cokelat-tua lining-nums">
        {invitation.title}
      </h1>
      <StatusBadge status={getLiveStatus(invitation, now)}>
        {describeStatus(invitation, now)}
      </StatusBadge>
    </div>
  );
}

async function InvitationMenu({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const progress = await getEditProgress(id);
  return progress && <StepNav invitationId={id} progress={progress} />;
}
