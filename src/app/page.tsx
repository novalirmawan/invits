import Link from "next/link";
import { themes } from "@/themes";

// Halaman sementara. Landing page lengkap dibuat di Milestone 5.
export default function Home() {
  return (
    <main className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-semibold">Invits</h1>
      <p className="mt-2">Undangan pernikahan digital. Lihat contoh temanya:</p>
      <ul className="mt-6">
        {themes.map(({ slug, name }) => (
          <li key={slug}>
            <Link
              href={`/demo/${slug}?to=Budi+Santoso`}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex gap-6">
        {[
          { href: "/login", label: "Masuk" },
          { href: "/register", label: "Daftar" },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {label}
          </Link>
        ))}
      </p>
    </main>
  );
}
