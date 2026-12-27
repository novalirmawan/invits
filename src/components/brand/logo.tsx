type Props = {
  /** Tanpa "Undangan Digital" di HP, supaya muat di menu atas. */
  isCompact?: boolean;
};

/** Lambang hati bergaris emas dan tulisan Invits. */
export function Logo({ isCompact = false }: Props) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        aria-hidden
        viewBox="0 0 48 44"
        className="h-9 w-auto shrink-0 text-invits-emas"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M24 13C20 4 5 2 3 15c-1 9 8 17 21 26 13-9 22-17 21-26C43 3 31 3 26 10c-4 6-9 11-11 16 5 1 13-3 17-11" />
      </svg>
      <span className="flex flex-col">
        <span className="font-invits-serif text-[1.75rem] leading-6 font-bold">
          Invits
        </span>
        <span
          className={`mt-1 text-[0.6875rem] leading-none tracking-wide whitespace-nowrap ${
            isCompact ? "max-sm:hidden" : ""
          }`}
        >
          Undangan Digital
        </span>
      </span>
    </span>
  );
}
