import { CalendarDays, ExternalLink, UsersRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/form-styles";
import { formatDate } from "@/lib/format-date";
import { describeStatus, getLiveStatus } from "@/lib/invitation-status";
import type { InvitationListItem } from "@/lib/invitations";
import { photoUrl } from "@/lib/photos";
import type { RsvpTotals } from "@/lib/rsvp-recap";
import { StatusBadge } from "./status-badge";

type Props = {
  invitation: InvitationListItem;
  /** Kosong kalau belum ada jawaban */
  totals?: RsvpTotals;
  now: number;
};

export function InvitationCard({ invitation, totals, now }: Props) {
  const { id, title, slug, mainEvent } = invitation;
  const status = getLiveStatus(invitation, now);
  const isLive = status === "trial" || status === "active";
  const isStopped = status === "expired" || status === "suspended";
  const cover = photoUrl(invitation.coverPath);
  const base = `/dashboard/invitations/${id}`;

  const primary = isStopped
    ? { href: `${base}/terbitkan`, label: "Aktifkan" }
    : { href: base, label: status === "draft" ? "Lanjutkan Edit" : "Edit" };
  const links = [
    ...(isStopped ? [{ href: base, label: "Edit" }] : []),
    ...(status === "draft"
      ? [{ href: `${base}/terbitkan`, label: "Periksa & Terbitkan" }]
      : [
          { href: `${base}/tamu`, label: "Tamu" },
          { href: `${base}/rsvp`, label: "RSVP" },
          // Yang sudah berhenti punya tombol Aktifkan ke halaman yang sama.
          ...(isLive
            ? [{ href: `${base}/terbitkan`, label: "Masa Aktif" }]
            : []),
        ]),
  ];

  return (
    <article className="overflow-hidden rounded-3xl border border-invits-garis bg-white shadow-[0_1.5rem_3rem_-2.25rem_rgb(66_42_31/0.4)] sm:grid sm:grid-cols-[13rem_1fr]">
      <div
        className={`relative bg-invits-krem sm:h-full ${cover ? "h-44" : "h-28"}`}
      >
        {cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes="(min-width: 40rem) 20rem, 100vw"
            className="object-cover object-[50%_30%]"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 sm:p-6">
            <Image
              src="/landing/bunga.png"
              alt=""
              width={2172}
              height={724}
              sizes="16rem"
              className="w-56 max-w-full"
            />
          </div>
        )}
      </div>

      <div className="min-w-0 p-5 sm:p-6">
        <StatusBadge status={status}>
          {describeStatus(invitation, now)}
        </StatusBadge>
        <h3 className="mt-3 font-invits-serif text-3xl leading-tight font-semibold break-words text-invits-cokelat-tua lining-nums">
          {title}
        </h3>
        {isLive ? (
          <a
            href={`/${slug}`}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 max-w-full items-center gap-2 underline decoration-invits-taupe underline-offset-4 hover:decoration-current"
          >
            <span className="min-w-0 break-words">/{slug}</span>
            <ExternalLink aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">(buka undangan di tab baru)</span>
          </a>
        ) : (
          <p className="mt-1 break-words text-invits-redup">/{slug}</p>
        )}

        <ul className="mt-2 space-y-1.5 text-invits-redup">
          <li className="flex gap-2.5">
            <CalendarDays aria-hidden className="mt-0.5 size-5 shrink-0" />
            {mainEvent
              ? formatDate(mainEvent.startsAt, mainEvent.timeZone)
              : "Tanggal acara belum diisi"}
          </li>
          {(totals || status !== "draft") && (
            <li className="flex gap-2.5">
              <UsersRound aria-hidden className="mt-0.5 size-5 shrink-0" />
              {totals
                ? `${totals.hadir.people} orang akan datang`
                : "Belum ada jawaban RSVP"}
            </li>
          )}
        </ul>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
          <Link
            href={primary.href}
            className={`${primaryButtonClass} ${isStopped ? "" : "col-span-2"}`}
          >
            {primary.label}
            <span className="sr-only"> {title}</span>
          </Link>
          {links.map(({ href, label }) => (
            <Link
              key={label}
              href={href}
              className={`${secondaryButtonClass} ${links.length === 1 ? "col-span-2" : ""}`}
            >
              {label}
              <span className="sr-only"> {title}</span>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
