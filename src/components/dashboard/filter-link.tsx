import Link from "next/link";
import { LinkPending } from "@/components/brand/link-pending";
import { smallButtonClass } from "@/components/form-styles";

type Props = {
  href: string;
  isCurrent?: boolean;
  /** Tetap di posisi yang sama, untuk saringan di tengah halaman */
  keepScroll?: boolean;
  children: React.ReactNode;
};

/** Tombol saringan atau nomor halaman, dengan hati Invits selama menunggu. */
export function FilterLink({ href, isCurrent, keepScroll, children }: Props) {
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "true" : undefined}
      scroll={!keepScroll}
      className={`relative ${smallButtonClass} aria-current:border-invits-cokelat aria-current:bg-invits-cokelat aria-current:text-white`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}
