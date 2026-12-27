"use client";

import { Images, MailOpen, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/admin", label: "Undangan", Icon: MailOpen },
  { href: "/admin/pengguna", label: "Pengguna", Icon: UsersRound },
  { href: "/admin/katalog", label: "Tema & musik", Icon: Images },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Halaman admin" className="mb-7">
      <ul className="grid grid-cols-3 gap-1 rounded-2xl border border-invits-garis bg-white p-1">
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
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-sm leading-tight font-medium transition-colors motion-reduce:transition-none sm:min-h-12 sm:flex-row sm:gap-2 sm:text-base ${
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
