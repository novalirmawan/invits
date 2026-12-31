"use client";

import {
  CalendarDays,
  Check,
  ChevronDown,
  Eye,
  Gift,
  Heart,
  Image as ImageIcon,
  type LucideIcon,
  MailCheck,
  Send,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { EditProgress, StepState } from "@/lib/edit-progress";

type Step = { path: string; label: string; Icon: LucideIcon };

const contentSteps: Step[] = [
  { path: "", label: "Info dasar", Icon: SlidersHorizontal },
  { path: "/mempelai", label: "Mempelai", Icon: Heart },
  { path: "/acara", label: "Acara", Icon: CalendarDays },
  { path: "/foto", label: "Foto", Icon: ImageIcon },
  { path: "/amplop", label: "Amplop", Icon: Gift },
];
const shareSteps: Step[] = [
  { path: "/pratinjau", label: "Pratinjau", Icon: Eye },
  { path: "/terbitkan", label: "Terbitkan", Icon: Send },
  { path: "/tamu", label: "Tamu", Icon: UsersRound },
  { path: "/rsvp", label: "RSVP", Icon: MailCheck },
];

type Props = {
  invitationId: string;
  progress: EditProgress;
  /** Isi demo tema: tanpa menu terbitkan, tamu, dan RSVP */
  isDemo: boolean;
};

/** Di HP berupa tombol yang membuka semua menu, di layar lebar selalu tampil. */
export function StepNav({ invitationId, progress, isDemo }: Props) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const base = `/dashboard/invitations/${invitationId}`;
  const current = [...contentSteps, ...shareSteps].find(
    ({ path }) => pathname === `${base}${path}`,
  );
  const doneCount = contentSteps.filter(
    ({ path }) => progress[path] === "done",
  ).length;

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

  const renderSteps = (steps: Step[], isTile = false) => (
    <ul
      className={`mt-1.5 grid gap-1.5 lg:grid-cols-1 lg:gap-0.5 ${
        isTile ? "grid-cols-3" : "grid-cols-2"
      }`}
    >
      {steps.map(({ path, label, Icon }) => {
        const isCurrent = path === current?.path;
        return (
          <li key={path}>
            <Link
              href={`${base}${path}`}
              aria-current={isCurrent ? "page" : undefined}
              onClick={() => setIsOpen(false)}
              className={`relative flex min-h-12 items-center gap-2.5 rounded-xl px-3 transition-colors ${
                isTile
                  ? "max-lg:flex-col max-lg:items-start max-lg:gap-1.5 max-lg:px-2 max-lg:py-2.5 max-lg:text-sm"
                  : ""
              } ${
                isCurrent
                  ? "bg-invits-cokelat font-medium text-white"
                  : "bg-invits-gading hover:bg-invits-krem lg:bg-transparent"
              }`}
            >
              <Icon aria-hidden className="size-5 shrink-0" />
              <span className="min-w-0 grow">{label}</span>
              {progress[path] && <StepMark state={progress[path]} />}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <nav
      aria-label="Bagian undangan"
      data-menu-undangan
      className="sticky top-2 z-30 mt-5 lg:top-6 lg:self-start"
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
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex min-h-13 w-full items-center gap-2.5 rounded-2xl border border-invits-tepi bg-white px-4 text-left shadow-[0_0.75rem_1.5rem_-1rem_rgb(66_42_31/0.45)] lg:hidden"
      >
        {current && (
          <current.Icon
            aria-hidden
            className="size-5 shrink-0 text-invits-cokelat"
          />
        )}
        <span className="min-w-0 grow font-semibold">{current?.label}</span>
        <span className="text-sm text-invits-redup">Semua menu</span>
        <ChevronDown
          aria-hidden
          className={`size-5 shrink-0 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id="menu-undangan"
        className={`rounded-2xl border border-invits-garis bg-white p-3.5 max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:mt-2 max-lg:max-h-[calc(100svh-5.5rem)] max-lg:overflow-y-auto max-lg:shadow-xl ${
          isOpen ? "" : "max-lg:hidden"
        }`}
      >
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 px-1 text-sm text-invits-redup">
          <span className="font-semibold text-invits-arang">
            {isDemo ? "Isi demo" : "Isi undangan"}
          </span>
          {doneCount} dari {contentSteps.length} terisi
        </p>
        {renderSteps(contentSteps, true)}
        <p className="mt-4 px-1 text-sm font-semibold">
          {isDemo ? "Lihat hasil" : "Terbitkan dan tamu"}
        </p>
        {renderSteps(isDemo ? shareSteps.slice(0, 1) : shareSteps)}
      </div>
    </nav>
  );
}

function StepMark({ state }: { state: StepState }) {
  if (state === "done") {
    return (
      <span className="flex size-5 shrink-0 max-lg:absolute max-lg:top-2 max-lg:right-2 items-center justify-center rounded-full bg-green-800 text-white">
        <Check aria-hidden className="size-3.5" strokeWidth={3} />
        <span className="sr-only">, terisi</span>
      </span>
    );
  }
  return (
    <span
      className={`size-5 shrink-0 rounded-full border-2 max-lg:absolute max-lg:top-2 max-lg:right-2 ${
        state === "todo" ? "border-current" : "border-dashed border-current/50"
      }`}
    >
      <span className="sr-only">
        {state === "todo" ? ", wajib diisi" : ", belum lengkap, tidak wajib"}
      </span>
    </span>
  );
}
