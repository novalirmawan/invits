import { Suspense } from "react";
import { EditorBackLink } from "@/components/dashboard/editor-back-link";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { StepNav } from "@/components/dashboard/step-nav";
import { getEditProgress } from "@/lib/edit-progress";
import { describeStatus, getLiveStatus } from "@/lib/invitation-status";
import { getMyInvitation } from "@/lib/invitations";
import { getDemoThemeId } from "@/lib/theme-demo";

type Props = LayoutProps<"/dashboard/invitations/[id]">;

export default function InvitationLayout({ children, params }: Props) {
  return (
    <>
      <Suspense fallback={<div className="h-11" />}>
        <InvitationBackLink params={params} />
      </Suspense>
      <Suspense>
        <InvitationHeader params={params} />
      </Suspense>
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <Suspense>
          <InvitationMenu params={params} />
        </Suspense>
        <div className="min-w-0 lg:col-start-2">{children}</div>
      </div>
    </>
  );
}

async function InvitationBackLink({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const isDemo = (await getDemoThemeId(id)) !== null;
  return <EditorBackLink invitationId={id} isDemo={isDemo} />;
}

// Halamannya sendiri yang menampilkan "tidak ditemukan".

async function InvitationHeader({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const [invitation, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    getDemoThemeId(id),
  ]);
  if (!invitation) return null;
  const now = new Date().getTime();
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 className="min-w-0 font-invits-serif text-4xl leading-tight font-semibold break-words text-invits-cokelat-tua lining-nums">
        {invitation.title}
      </h1>
      {demoThemeId ? (
        <p className="w-full text-invits-redup">
          Yang disimpan di sini langsung terlihat oleh semua pengunjung demo.
          Pakai nama dan nomor rekening karangan.
        </p>
      ) : (
        <StatusBadge status={getLiveStatus(invitation, now)}>
          {describeStatus(invitation, now)}
        </StatusBadge>
      )}
    </div>
  );
}

async function InvitationMenu({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const [invitation, progress, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    getEditProgress(id),
    getDemoThemeId(id),
  ]);
  return (
    progress && (
      <StepNav
        invitationId={id}
        progress={progress}
        isDraft={invitation?.status === "draft"}
        isDemo={demoThemeId !== null}
      />
    )
  );
}
