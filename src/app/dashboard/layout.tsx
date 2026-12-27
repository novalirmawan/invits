import Link from "next/link";
import { brandClass } from "@/components/brand/fonts";
import { Logo } from "@/components/brand/logo";
import { logout } from "../(akun)/actions";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className={`${brandClass} min-h-svh`}>
      <header className="border-b border-invits-garis">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center"
          >
            <Logo />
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
      <main className="mx-auto max-w-4xl px-5 py-8 sm:py-10">{children}</main>
    </div>
  );
}
