"use client";

import Link from "next/link";
import { pickTheme } from "@/lib/form-memory";

type Props = {
  slug: string;
  name: string;
  className: string;
};

/** Membuka formulir undangan baru dengan tema ini sudah terpilih. */
export function UseThemeLink({ slug, name, className }: Props) {
  return (
    <Link
      href={`/undangan/baru?tema=${slug}`}
      onClick={() => pickTheme(slug)}
      className={className}
    >
      Gunakan Tema<span className="sr-only"> {name}</span>
    </Link>
  );
}
