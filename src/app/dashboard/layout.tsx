import Link from "next/link";
import { logout } from "../(akun)/actions";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="min-h-svh bg-minimalis-gading text-minimalis-arang">
      <header className="border-b border-stone-300">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center font-semibold"
          >
            Invits
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="min-h-11 underline underline-offset-4"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
    </div>
  );
}
