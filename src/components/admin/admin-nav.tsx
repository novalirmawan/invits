"use client";

import { Images, MailOpen, UsersRound, WalletCards } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/admin", label: "Undangan", Icon: MailOpen },
  { href: "/admin/pembayaran", label: "Pembayaran", Icon: WalletCards },
  { href: "/admin/pengguna", label: "Pengguna", Icon: UsersRound },
  { href: "/admin/katalog", label: "Tema & musik", Icon: Images },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Halaman admin" className="mb-7">
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-2xl border border-invits-garis bg-white p-1">
        {pages.map(({ href, label, Icon }) => {
          const isCurrent =
            href === "/admin"
              ? pathname === href || pathname.startsWith("/admin/undangan/")
              : pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-1 leading-tight font-medium transition-colors motion-reduce:transition-none ${
                  isCurrent
                    ? "bg-invits-cokelat text-white"
                    : "hover:bg-invits-krem"
                }`}
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
