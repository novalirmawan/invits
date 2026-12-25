import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { primaryButtonClass, textLinkClass } from "@/components/form-styles";
import { getCurrentUser } from "@/lib/current-user";
import { describeStatus } from "@/lib/invitation-status";
import { getMyInvitations } from "@/lib/invitations";
import { getRsvpTotals } from "@/lib/rsvp-recap";

export const metadata: Metadata = { title: "Dashboard | Invits" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<p role="status">Memuat…</p>}>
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
      <h1 className="text-2xl font-semibold break-words">
        Halo{user.name && `, ${user.name}`}
      </h1>
      <p className="mt-1 break-words text-stone-600">{user.email}</p>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Undangan saya</h2>
        {invitations.length > 0 ? (
          <ul className="mt-3 divide-y divide-stone-300 border-y border-stone-300">
            {invitations.map((invitation) => (
              <li key={invitation.id}>
                <Link
                  href={`/dashboard/invitations/${invitation.id}`}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <span className="min-w-0">
                    <span className="block font-medium break-words">
                      {invitation.title}
                    </span>
                    <span className="block text-sm break-words text-stone-600">
                      /{invitation.slug}
                    </span>
                    <span className="block text-sm text-stone-600">
                      {describeStatus(invitation, now)}
                    </span>
                    {totals.has(invitation.id) && (
                      <span className="block text-sm text-stone-600">
                        RSVP: {totals.get(invitation.id)!.hadir.people} orang
                        akan datang
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 underline underline-offset-4">
                    Edit
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2">
            Belum ada undangan. Buat yang pertama, isiannya bisa dilengkapi
            nanti.
          </p>
        )}
        <Link
          href="/dashboard/invitations/new"
          className={`${primaryButtonClass} mt-6 w-full sm:w-auto`}
        >
          Buat Undangan
        </Link>
      </section>

      <Link href="/" className={`${textLinkClass} mt-6`}>
        Lihat contoh tema
      </Link>
    </>
  );
}
