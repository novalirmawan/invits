"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const steps = [
  { path: "", label: "Info dasar" },
  { path: "/mempelai", label: "Mempelai" },
  { path: "/acara", label: "Acara" },
];

export function StepNav({ invitationId }: { invitationId: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Bagian undangan" className="mt-5 border-b border-stone-300">
      <ul className="-mb-px flex gap-6 overflow-x-auto">
        {steps.map(({ path, label }) => {
          const href = `/dashboard/invitations/${invitationId}${path}`;
          const isCurrent = pathname === href;
          return (
            <li key={path} className="shrink-0">
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`inline-flex min-h-11 items-center border-b-2 ${
                  isCurrent
                    ? "border-minimalis-sage font-semibold"
                    : "border-transparent"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
