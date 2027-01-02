import {
  ArrowRight,
  CalendarClock,
  ChevronDown,
  Eye,
  type LucideIcon,
  MailCheck,
  PencilLine,
  Send,
  UsersRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/dashboard/page-intro";
import { StepList } from "@/components/dashboard/step-list";
import {
  cardClass,
  cardTitleClass,
  primaryButtonClass,
  secondaryButtonClass,
  successClass,
} from "@/components/form-styles";
import { CopyButton } from "@/components/invitation/copy-button";
import { getEditProgress } from "@/lib/edit-progress";
import { contentSteps, editorPath, getFinalSteps } from "@/lib/edit-steps";
import {
  formatTimeLeft,
  getLiveStatus,
  type LiveStatus,
} from "@/lib/invitation-status";
import { getMyInvitation } from "@/lib/invitations";
import { getSiteUrl } from "@/lib/site-url";
import { getDemoThemeId } from "@/lib/theme-demo";

export const metadata: Metadata = { title: "Ringkasan | Invits" };

const publishedIntro: Record<Exclude<LiveStatus, "draft">, [string, string]> = {
  trial: [
    "Undangan sudah terbit",
    "Sekarang kirim ke tamu. Perubahan yang Anda simpan langsung terlihat oleh mereka.",
  ],
  active: [
    "Undangan sudah terbit",
    "Sekarang kirim ke tamu. Perubahan yang Anda simpan langsung terlihat oleh mereka.",
  ],
  expired: [
    "Masa aktif sudah habis",
    "Tamu belum bisa membuka undangan sampai diaktifkan lagi. Data Anda tetap aman.",
  ],
  suspended: [
    "Undangan dinonaktifkan admin",
    "Tamu tidak bisa membukanya untuk sementara. Data Anda tetap aman.",
  ],
};

export default async function SummaryPage({
  params,
  searchParams,
}: PageProps<"/dashboard/invitations/[id]">) {
  const [{ id }, { baru, alamat }] = await Promise.all([params, searchParams]);
  const [invitation, progress, demoThemeId, siteUrl] = await Promise.all([
    getMyInvitation(id),
    getEditProgress(id),
    getDemoThemeId(id),
    getSiteUrl(),
  ]);
  if (!invitation || !progress) notFound();

  const isDemo = demoThemeId !== null;
  const now = new Date().getTime();
  const status = getLiveStatus(invitation, now);
  const finalSteps = getFinalSteps(isDemo);
  const steps = [...contentSteps, ...finalSteps];

  if (status !== "draft" && !isDemo) {
    const [title, description] = publishedIntro[status];
    const isLive = status === "trial" || status === "active";
    return (
      <div className="max-w-2xl">
        <PageIntro title={title}>{description}</PageIntro>
        <div className="mt-6 space-y-3">
          {!isLive && (
            <ActionCard
              href={editorPath(id, "/terbitkan")}
              Icon={Send}
              label="Aktifkan Undangan"
              hint="Lihat cara mengaktifkannya"
              isPrimary
            />
          )}
          <ActionCard
            href={editorPath(id, "/tamu")}
            Icon={UsersRound}
            label="Tamu & Bagikan"
            hint={
              isLive
                ? "Tulis nama tamu, lalu kirim lewat WhatsApp"
                : "Lihat dan siapkan nama tamu"
            }
            isPrimary={isLive}
          />
          {isLive && (
            <ActionCard
              href={editorPath(id, "/terbitkan")}
              Icon={CalendarClock}
              label="Status Undangan"
              hint={`${status === "trial" ? "Uji coba sisa" : "Sisa"} ${formatTimeLeft(invitation.expiresAt!, now)}. ${status === "trial" ? "Aktifkan" : "Perpanjang"} atau hapus undangan di sini`}
            />
          )}
          <ActionCard
            href={editorPath(id, "/rsvp")}
            Icon={MailCheck}
            label="RSVP"
            hint="Siapa yang hadir, dan ucapan dari tamu"
          />
          <ActionCard
            href={editorPath(id, "/pratinjau")}
            Icon={Eye}
            label="Preview"
            hint="Tampilan undangan di HP dan laptop"
          />
          <details className="group rounded-3xl border border-invits-garis bg-white">
            <summary className="flex min-h-18 cursor-pointer list-none items-center gap-4 rounded-3xl px-5 py-3.5 hover:bg-invits-krem [&::-webkit-details-marker]:hidden">
              <PencilLine
                aria-hidden
                className="size-6 shrink-0 text-invits-emas"
              />
              <span className="min-w-0 grow leading-snug">
                <span className="block font-semibold">Ubah Isi Undangan</span>
                <span className="block text-sm text-invits-redup">
                  Tema, musik, mempelai, acara, foto, dan amplop
                </span>
              </span>
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <div className="border-t border-invits-garis px-5">
              <StepList
                invitationId={id}
                steps={contentSteps}
                progress={progress}
              />
            </div>
          </details>
        </div>
        {isLive && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`/${invitation.slug}`}
              target="_blank"
              rel="noopener"
              className={secondaryButtonClass}
            >
              Buka Undangan
              <span className="sr-only">(tab baru)</span>
            </a>
            <CopyButton
              text={`${siteUrl}/${invitation.slug}`}
              label="Salin Link"
              className={secondaryButtonClass}
            />
          </div>
        )}
      </div>
    );
  }

  // Yang boleh dilewati tidak menahan pengguna untuk menerbitkan.
  const next =
    contentSteps.find(({ path }) => progress[path] === "todo") ?? finalSteps[0];
  const isReady = next === finalSteps[0];
  return (
    <div className="max-w-2xl">
      {baru !== undefined && (
        <p role="status" className={`${successClass} mt-6`}>
          Undangan berhasil dibuat dan tersimpan sebagai draf. Hanya Anda yang
          bisa melihatnya.
          {alamat === "diganti" &&
            ` Alamat yang Anda pilih sudah dipakai, jadi sementara kami pakai /${invitation.slug}. Anda bisa menggantinya di Info dasar.`}
        </p>
      )}
      <PageIntro
        title={
          isDemo
            ? "Isi demo tema"
            : isReady
              ? "Undangan siap diterbitkan"
              : "Lengkapi undangan Anda"
        }
      >
        {isDemo
          ? "Pilih bagian yang ingin diubah."
          : isReady
            ? "Yang wajib sudah lengkap. Periksa dulu tampilannya, lalu terbitkan."
            : "Isi satu per satu dari atas. Setiap langkah tersimpan, jadi boleh dilanjutkan nanti."}
      </PageIntro>
      <div className={`${cardClass} mt-6 py-2! sm:py-3!`}>
        <StepList invitationId={id} steps={steps} progress={progress} />
      </div>
      {!isDemo && (
        <>
          <Link
            href={editorPath(id, next.path)}
            className={`${primaryButtonClass} mt-5 w-full gap-2 sm:w-auto`}
          >
            {isReady ? "Lanjut: Preview" : `Lanjut: Isi ${next.label}`}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <section className="mt-9">
            <h2 className={cardTitleClass}>Setelah terbit</h2>
            <p className="mt-1 text-invits-redup">
              Daftar tamu boleh disiapkan dari sekarang.
            </p>
            <div className="mt-4 space-y-3">
              <ActionCard
                href={editorPath(id, "/tamu")}
                Icon={UsersRound}
                label="Tamu & Bagikan"
                hint="Nama tamu dan pesan WhatsApp"
              />
              <ActionCard
                href={editorPath(id, "/rsvp")}
                Icon={MailCheck}
                label="RSVP"
                hint="Siapa yang hadir, dan ucapan dari tamu"
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

type ActionCardProps = {
  href: string;
  Icon: LucideIcon;
  label: string;
  hint: string;
  isPrimary?: boolean;
};

function ActionCard({
  href,
  Icon,
  label,
  hint,
  isPrimary = false,
}: ActionCardProps) {
  return (
    <Link
      href={href}
      className={`flex min-h-18 items-center gap-4 rounded-3xl border px-5 py-3.5 transition-colors ${
        isPrimary
          ? "border-invits-cokelat bg-invits-cokelat text-white hover:bg-invits-cokelat-tua"
          : "border-invits-garis bg-white hover:bg-invits-krem"
      }`}
    >
      <Icon
        aria-hidden
        className={`size-6 shrink-0 ${isPrimary ? "" : "text-invits-emas"}`}
      />
      <span className="min-w-0 grow leading-snug">
        <span className="block font-semibold">{label}</span>
        <span
          className={`block text-sm ${isPrimary ? "text-white/90" : "text-invits-redup"}`}
        >
          {hint}
        </span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0" />
    </Link>
  );
}
