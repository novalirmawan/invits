"use client";

import {
  CalendarClock,
  ChevronDown,
  Eye,
  LayoutList,
  type LucideIcon,
  MailCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  contentSteps,
  type EditProgress,
  editorPath,
  getFinalSteps,
} from "@/lib/edit-steps";
import { describeStep, StepMark } from "./step-mark";

type MenuItem = { path: string; label: string; Icon: LucideIcon };

const guestItems: MenuItem[] = [
  { path: "/tamu", label: "Tamu & Bagikan", Icon: UsersRound },
  { path: "/rsvp", label: "RSVP", Icon: MailCheck },
];

/** Setelah terbit, keduanya bukan lagi langkah yang harus dikerjakan. */
const finalIcons: Record<string, LucideIcon> = {
  "/pratinjau": Eye,
  "/terbitkan": CalendarClock,
};

type Props = {
  invitationId: string;
  progress: EditProgress;
  /** Belum pernah terbit, jadi langkahnya masih dituntun berurutan */
  isDraft: boolean;
  /** Isi demo tema: tanpa menu Terbitkan, tamu, dan RSVP */
  isDemo: boolean;
};

/** Di HP berupa penunjuk langkah yang bisa dibuka, di laptop selalu tampil. */
export function StepNav({ invitationId, progress, isDraft, isDemo }: Props) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const isStepped = isDraft || isDemo;
  const finalSteps = getFinalSteps(isDemo, !isDraft);
  const steps = [...contentSteps, ...(isStepped ? finalSteps : [])];
  const otherItems: MenuItem[] = [
    ...(isStepped
      ? []
      : finalSteps.map(({ path, label }) => ({
          path,
          label,
          Icon: finalIcons[path],
        }))),
    ...(isDemo ? [] : guestItems),
  ];
  const isAt = (path: string) => pathname === editorPath(invitationId, path);
  const index = steps.findIndex(({ path }) => isAt(path));
  const label =
    steps[index]?.label ?? otherItems.find(({ path }) => isAt(path))?.label;
  const isNumbered = index >= 0 && isStepped;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  function toggle() {
    if (!isOpen) {
      // Naikkan ke atas layar dulu, supaya semua langkah muat di bawahnya.
      const top = navRef.current?.getBoundingClientRect().top ?? 0;
      window.scrollBy({ top: Math.max(top - 8, 0), behavior: "instant" });
    }
    setIsOpen(!isOpen);
  }

  const linkProps = (path: string) => ({
    href: editorPath(invitationId, path),
    "aria-current": isAt(path) ? ("page" as const) : undefined,
    onClick: () => setIsOpen(false),
    className: `flex min-h-12 items-center gap-3 rounded-xl px-2.5 py-1.5 transition-colors ${
      isAt(path)
        ? "bg-invits-cokelat font-medium text-white"
        : "hover:bg-invits-krem"
    }`,
  });
  const renderItem = ({ path, label, Icon }: MenuItem) => (
    <Link key={path} {...linkProps(path)}>
      <span className="flex size-8 shrink-0 items-center justify-center">
        <Icon aria-hidden className="size-5" />
      </span>
      {label}
    </Link>
  );

  return (
    <nav
      ref={navRef}
      aria-label="Langkah undangan"
      data-menu-undangan
      className={`sticky top-2 z-30 mt-5 lg:top-6 lg:self-start ${
        // Di HP, halaman Ringkasan sudah berisi semua langkah.
        isAt("") ? "max-lg:hidden" : ""
      }`}
    >
      {isOpen && (
        <div
          aria-hidden
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-invits-cokelat-tua/25 lg:hidden"
        />
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="menu-undangan"
        onClick={toggle}
        className="relative block w-full rounded-2xl border border-invits-tepi bg-white px-4 py-2.5 text-left shadow-[0_0.75rem_1.5rem_-1rem_rgb(66_42_31/0.45)] lg:hidden"
      >
        <span className="flex items-center gap-3">
          <span className="min-w-0 grow leading-tight">
            <span className="block text-sm text-invits-redup">
              {isNumbered
                ? `Langkah ${index + 1} dari ${steps.length}`
                : index >= 0
                  ? "Ubah undangan"
                  : "Undangan"}
            </span>
            <span className="block font-semibold">{label}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-invits-cokelat underline decoration-invits-taupe underline-offset-4">
            {isNumbered ? "Semua langkah" : "Semua menu"}
            <ChevronDown
              aria-hidden
              className={`size-5 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
            />
          </span>
        </span>
        {isNumbered && (
          <span aria-hidden className="mt-2 flex gap-1">
            {steps.map(({ path }, position) => (
              <span
                key={path}
                className={`h-1.5 grow rounded-full ${
                  position <= index ? "bg-invits-cokelat" : "bg-invits-garis"
                }`}
              />
            ))}
          </span>
        )}
      </button>
      <div
        id="menu-undangan"
        className={`rounded-2xl border border-invits-garis bg-white p-2.5 max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:mt-2 max-lg:max-h-[calc(100svh-6.5rem)] max-lg:overflow-y-auto max-lg:shadow-xl ${
          isOpen ? "" : "max-lg:hidden"
        }`}
      >
        {renderItem({ path: "", label: "Ringkasan", Icon: LayoutList })}
        <ol className="mt-1 space-y-0.5 border-t border-invits-garis pt-1">
          {steps.map(({ path, label }, position) => (
            <li key={path}>
              <Link {...linkProps(path)}>
                <StepMark
                  number={position + 1}
                  state={progress[path]}
                  isCurrent={isAt(path)}
                />
                <span className="min-w-0 leading-tight">
                  <span className="block">{label}</span>
                  {progress[path] && (
                    <span
                      className={`block text-sm font-normal ${isAt(path) ? "text-white/85" : "text-invits-redup"}`}
                    >
                      {describeStep(progress[path])}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        {!isDemo && (
          <div className="mt-1 border-t border-invits-garis pt-2">
            {isDraft && (
              <p className="px-2.5 text-sm text-invits-redup">Setelah terbit</p>
            )}
            {otherItems.map(renderItem)}
          </div>
        )}
      </div>
    </nav>
  );
}
