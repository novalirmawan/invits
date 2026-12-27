import { LogoMark } from "./logo-mark";

type Props = {
  /** Tanpa "Undangan Digital" di HP, supaya muat di menu atas. */
  isCompact?: boolean;
};

/** Lambang hati bergaris emas dan tulisan Invits. */
export function Logo({ isCompact = false }: Props) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="h-9 w-auto shrink-0 text-invits-emas" />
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
