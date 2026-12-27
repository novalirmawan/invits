import Link from "next/link";
import { logout } from "@/app/(akun)/actions";
import { Logo } from "@/components/brand/logo";
import { textLinkClass } from "@/components/form-styles";

type Props = {
  homeHref: "/dashboard" | "/admin";
  /** Link tambahan di samping "Keluar" */
  link?: { href: string; label: string };
};

export function AppHeader({ homeHref, link }: Props) {
  return (
    <header className="border-b border-invits-garis">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
        <Link href={homeHref} className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-3 text-sm sm:gap-5 sm:text-base">
          {link && (
            <Link href={link.href} className={textLinkClass}>
              {link.label}
            </Link>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="min-h-11 underline underline-offset-4"
            >
              Keluar
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
