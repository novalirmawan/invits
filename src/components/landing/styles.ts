const base =
  "inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap transition duration-200 active:scale-[0.98] motion-reduce:transition-none";
const solid = "bg-invits-cokelat text-white hover:bg-invits-cokelat-tua";
const outline =
  "border border-invits-taupe bg-white/60 text-invits-arang hover:border-invits-cokelat hover:bg-white";
const large = "min-h-12 gap-2.5 px-6";
const small = "min-h-11 gap-2 px-4 text-sm";

export const solidButton = `${base} ${solid} ${large}`;
export const outlineButton = `${base} ${outline} ${large}`;
export const smallSolidButton = `${base} ${solid} ${small}`;
export const smallOutlineButton = `${base} ${outline} ${small}`;

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
