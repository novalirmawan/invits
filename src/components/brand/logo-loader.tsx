import { LogoMark } from "./logo-mark";

type Props = {
  /** Dibaca pembaca layar. Yang terlihat hanya animasinya. */
  label?: string;
  className?: string;
};

/** Hati Invits yang digambar berulang selama menunggu. */
export function LogoLoader({
  label = "Memuat…",
  className = "min-h-[50svh] text-invits-emas",
}: Props) {
  return (
    <div
      role="status"
      data-memuat
      className={`flex items-center justify-center ${className}`}
    >
      <LogoMark className="logo-memuat h-14 w-auto" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

const themeLoaderClass: Record<string, string> = {
  "minimalis-elegan": "bg-minimalis-gading text-invits-emas",
  "modern-mewah": "bg-mewah-obsidian text-invits-champagne",
  "floral-garden": "bg-taman-kertas text-invits-emas",
  "tradisional-sunda": "bg-sunda-kertas text-invits-emas",
  "the-burgundy-heirloom": "bg-romansa-malam text-invits-champagne",
  "the-golden-reel": "bg-rol-malam text-invits-champagne",
};

/** Selayar penuh, dengan latar tema supaya warnanya tidak berkedip. */
export function InvitationLoader({ themeId }: { themeId: string }) {
  return (
    <LogoLoader
      label="Memuat undangan…"
      className={`min-h-svh ${themeLoaderClass[themeId] ?? "text-invits-emas"}`}
    />
  );
}
