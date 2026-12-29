import type { ReactNode } from "react";

type Props = {
  /** Mengatur letak dan tinggi. Lebarnya dari --lebar di theme.css. */
  className: string;
  /** Mengembang saat digulir sampai terlihat, bukan mengikuti pembuka */
  onScroll?: boolean;
  children: ReactNode;
};

/** Panel putih bertepi ukir dengan garis emas. */
export function CarvedPanel({ className, onScroll, children }: Props) {
  return (
    <div
      data-muncul={onScroll ? "panel" : undefined}
      className={`taman-panel ${className}`}
    >
      <div aria-hidden="true" className="taman-panel-kertas" />
      <Edge className="top-0" />
      <Edge className="bottom-0 -scale-y-100" />
      <span aria-hidden="true" className="taman-panel-sisi left-0" />
      <span aria-hidden="true" className="taman-panel-sisi right-0" />
      <div className="relative flex size-full flex-col items-center justify-center px-8 text-center">
        {children}
      </div>
    </div>
  );
}

/** Garis berukir di tepi panel. Bentuknya sama dengan mask di theme.css. */
function Edge({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 400 64"
      aria-hidden="true"
      className={`taman-panel-tepi absolute inset-x-0 w-full overflow-visible ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      {[1, -1].map((side) => (
        <path
          key={side}
          pathLength={1}
          transform={side === 1 ? undefined : "translate(400) scale(-1 1)"}
          d="M200 2C160 2 140 22 98 20C74 19 62 12 50 24C44 30 46 38 38 42C28 47 2 40 2 64"
        />
      ))}
    </svg>
  );
}
