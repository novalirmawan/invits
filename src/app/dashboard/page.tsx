import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { InvitationCard } from "@/components/dashboard/invitation-card";
import {
  primaryButtonClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { getCurrentUser } from "@/lib/current-user";
import { getMyInvitations } from "@/lib/invitations";
import { getRsvpTotals } from "@/lib/rsvp-recap";

export const metadata: Metadata = { title: "Dashboard | Invits" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const [user, invitations] = await Promise.all([
    getCurrentUser(),
    getMyInvitations(),
  ]);
  const totals = await getRsvpTotals(invitations.map(({ id }) => id));
  const now = new Date().getTime();
  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-tight font-semibold break-words text-invits-cokelat-tua">
        Halo{user.name && `, ${user.name}`}
      </h1>
      <p className="mt-1 break-words text-invits-redup">{user.email}</p>
      {user.isAdmin && (
        <Link href="/admin" className={`${textLinkClass} mt-1`}>
          Buka halaman admin
        </Link>
      )}

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Undangan saya</h2>
          {invitations.length > 0 && (
            <Link
              href="/dashboard/invitations/new"
              className={secondaryButtonClass}
            >
              <Plus aria-hidden className="size-5" />
              Buat Undangan
            </Link>
          )}
        </div>
        {invitations.length > 0 ? (
          <ul className="mt-4 space-y-5">
            {invitations.map((invitation) => (
              <li key={invitation.id}>
                <InvitationCard
                  invitation={invitation}
                  totals={totals.get(invitation.id)}
                  now={now}
                />
              </li>
            ))}
          </ul>
        ) : (
          <Empty />
        )}
      </section>

      <Link href="/#tema" className={`${textLinkClass} mt-6`}>
        Lihat contoh tema
      </Link>
    </>
  );
}

function Empty() {
  return (
    <div className="mt-4 rounded-3xl border border-invits-garis bg-white px-6 py-10 text-center">
      <Image
        src="/landing/bunga.png"
        alt=""
        width={2172}
        height={724}
        sizes="16rem"
        className="mx-auto w-56"
      />
      <h3 className="mt-5 font-invits-serif text-3xl font-semibold text-invits-cokelat-tua">
        Belum ada undangan
      </h3>
      <p className="mx-auto mt-2 max-w-sm text-balance text-invits-redup">
        Mulai dari nama dan tema. Data mempelai, acara, dan foto bisa dilengkapi
        nanti.
      </p>
      <Link
        href="/dashboard/invitations/new"
        className={`${primaryButtonClass} mt-6 w-full sm:w-auto`}
      >
        Buat Undangan
      </Link>
    </div>
  );
}

function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Memuat…</span>
      <div
        aria-hidden
        className="animate-pulse space-y-4 motion-reduce:animate-none"
      >
        <div className="h-10 w-48 rounded-xl bg-invits-garis" />
        <div className="h-5 w-60 rounded-xl bg-invits-garis" />
        <div className="h-80 rounded-3xl bg-invits-garis" />
      </div>
    </div>
  );
}
