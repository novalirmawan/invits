"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const steps = [
  { path: "", label: "Info dasar" },
  { path: "/mempelai", label: "Mempelai" },
  { path: "/acara", label: "Acara" },
  { path: "/foto", label: "Foto" },
  { path: "/amplop", label: "Amplop" },
  { path: "/pratinjau", label: "Pratinjau" },
  { path: "/terbitkan", label: "Terbitkan" },
  { path: "/tamu", label: "Tamu" },
  { path: "/rsvp", label: "RSVP" },
];

export function StepNav({ invitationId }: { invitationId: string }) {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);

  // Di HP menunya lebih lebar dari layar, jadi geser ke langkah yang aktif.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector("[aria-current]");
    if (!list || !current) return;
    const listBox = list.getBoundingClientRect();
    const box = current.getBoundingClientRect();
    list.scrollLeft +=
      box.left + box.width / 2 - (listBox.left + listBox.width / 2);
  }, [pathname]);

  return (
    <nav aria-label="Bagian undangan" className="mt-5 border-b border-stone-300">
      <ul ref={listRef} className="-mb-px flex gap-6 overflow-x-auto">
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
