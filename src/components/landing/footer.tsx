import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { sections } from "@/data/landing";
import { getAdminNumber } from "@/lib/admin-contact";
import { container } from "./styles";

const helpLinks = [
  { href: "/#faq", label: "FAQ" },
  { href: "/#cara", label: "Cara Penggunaan" },
  { href: "/login", label: "Masuk" },
  { href: "/forgot-password", label: "Lupa password" },
];

const linkClass =
  "inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline";

export function Footer() {
  const number = getAdminNumber();
  return (
    <footer className="border-t border-invits-garis bg-invits-gading">
      <div
        className={`${container} grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[2fr_1fr_1fr_1.2fr] lg:py-16`}
      >
        <div className="col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-5 max-w-xs text-invits-redup">
            Platform pembuatan undangan digital dengan desain elegan, fitur
            lengkap, dan mudah digunakan.
          </p>
        </div>
        <nav aria-label="Navigasi">
          <h2 className="font-semibold">Navigasi</h2>
          <ul className="mt-2">
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Bantuan">
          <h2 className="font-semibold">Bantuan</h2>
          <ul className="mt-2">
            {helpLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {number && (
          <div className="col-span-2 lg:col-span-1">
            <h2 className="font-semibold">Hubungi Kami</h2>
            <a
              href={`https://wa.me/${number}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} mt-2`}
            >
              <MessageCircle
                aria-hidden
                strokeWidth={1.5}
                className="size-5 text-invits-emas"
              />
              WhatsApp
            </a>
          </div>
        )}
      </div>
      <p className="border-t border-invits-garis py-5 text-center text-sm text-invits-redup">
        © 2026 Invits. All rights reserved.
      </p>
    </footer>
  );
}
