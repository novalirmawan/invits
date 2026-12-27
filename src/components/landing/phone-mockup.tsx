import type { ReactNode } from "react";

type Props = { children: ReactNode; className?: string };

/** Bingkai HP. Ukurannya mengikuti lebar yang diberikan pemakainya. */
export function PhoneMockup({ children, className = "" }: Props) {
  return (
    <div className={`@container ${className}`}>
      <div className="rounded-[14cqw] bg-linear-to-br from-stone-400 via-stone-200 to-stone-500 p-[0.8cqw] shadow-[0_2rem_4rem_-1.5rem_rgb(66_42_31/0.55)]">
        <div className="rounded-[13.4cqw] bg-[#0d0c0b] p-[2.8cqw]">
          <div className="relative aspect-[360/760] overflow-hidden rounded-[10.8cqw]">
            {children}
            <span className="absolute top-[2.4cqw] left-1/2 h-[6.4cqw] w-[24cqw] -translate-x-1/2 rounded-full bg-[#0d0c0b]" />
          </div>
        </div>
      </div>
    </div>
  );
}
