"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { textLinkClass } from "@/components/form-styles";
import { editorPath } from "@/lib/edit-steps";

type Props = { invitationId: string; isDemo: boolean };

/** Dari satu langkah ke Ringkasan, lalu dari Ringkasan ke daftar undangan. */
export function EditorBackLink({ invitationId, isDemo }: Props) {
  const summary = editorPath(invitationId);
  const isSummary = usePathname() === summary;
  const list = isDemo
    ? { href: "/admin/katalog", label: "Tema & musik" }
    : { href: "/dashboard", label: "Undangan saya" };
  const { href, label } = isSummary
    ? list
    : { href: summary, label: "Ringkasan" };
  return (
    <Link href={href} className={`${textLinkClass} gap-1.5`}>
      <ArrowLeft aria-hidden className="size-4" />
      {label}
    </Link>
  );
}
