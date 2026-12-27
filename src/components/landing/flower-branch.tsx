import Image from "next/image";

/** Hiasan ranting bunga. Letak, lebar, dan putarannya diatur pemakainya. */
export function FlowerBranch({ className }: { className: string }) {
  return (
    <Image
      src="/landing/bunga.png"
      alt=""
      width={2172}
      height={724}
      sizes="(min-width: 64rem) 25rem, 80vw"
      className={`pointer-events-none absolute max-w-none drop-shadow-[0_0.6rem_0.8rem_rgb(66_42_31/0.18)] ${className}`}
    />
  );
}
