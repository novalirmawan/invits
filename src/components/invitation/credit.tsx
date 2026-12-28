import { LogoMark } from "@/components/brand/logo-mark";

type Props = {
  className: string;
  /** Warna lambang hati */
  logoClassName: string;
};

/** Kredit Invits di akhir setiap tema. Jarak bawahnya memberi ruang menu. */
export function Credit({ className, logoClassName }: Props) {
  return (
    <aside
      aria-label="Pembuat undangan"
      className={`px-6 pt-6 pb-32 text-center text-sm md:pb-28 ${className}`}
    >
      <a
        href="https://invits.net"
        target="_blank"
        rel="noopener"
        className="inline-flex flex-col items-center gap-1 rounded-lg px-4 py-2 focus-visible:outline-2 focus-visible:outline-current"
      >
        <LogoMark className={`mb-1 h-8 w-auto ${logoClassName}`} />
        <span lang="en">
          made with love by <strong>Invits.net</strong>
        </span>
        <span lang="en" className="text-xs">
          part of Irmawan Corp.
        </span>
      </a>
    </aside>
  );
}
