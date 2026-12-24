import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/current-user";
import { logout } from "../(akun)/actions";

export const metadata: Metadata = { title: "Dashboard | Invits" };

export default function DashboardPage() {
  return (
    <div className="min-h-svh bg-minimalis-gading text-minimalis-arang">
      <header className="border-b border-stone-300">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3">
          <Link href="/" className="inline-flex min-h-11 items-center font-semibold">
            Invits
          </Link>
          <form action={logout}>
            <button type="submit" className="min-h-11 underline underline-offset-4">
              Keluar
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Suspense fallback={<p role="status">Memuat…</p>}>
          <Dashboard />
        </Suspense>
      </main>
    </div>
  );
}

async function Dashboard() {
  const user = await getCurrentUser();
  return (
    <>
      <h1 className="text-2xl font-semibold break-words">
        Halo{user.name && `, ${user.name}`}
      </h1>
      <p className="mt-1 break-words text-stone-600">{user.email}</p>
      <section className="mt-10 border-t border-stone-300 pt-6">
        <h2 className="text-lg font-semibold">Undangan saya</h2>
        <p className="mt-2">
          Belum ada undangan. Fitur membuat undangan sedang kami siapkan.
        </p>
        <Link
          href="/"
          className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Lihat contoh tema
        </Link>
      </section>
    </>
  );
}
