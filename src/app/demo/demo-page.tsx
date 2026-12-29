import type { Metadata } from "next";
import { type ComponentType, type ReactNode, Suspense } from "react";
import { onDemandBrandClass } from "@/components/brand/fonts-on-demand";
import { smallSolidButton, solidButton } from "@/components/landing/styles";
import { UseThemeLink } from "@/components/use-theme-link";
import { sampleInvitation, sampleWishes } from "@/data/sample-invitation";
import { getActiveThemes } from "@/lib/active-themes";
import { getDemoMusic } from "@/lib/demo-music";
import { parseGuestName } from "@/lib/guest-name";
import type { ThemeProps } from "@/themes/types";
import "./demo.css";

export function demoMetadata(themeName: string): Metadata {
  const { bride, groom } = sampleInvitation;
  return {
    title: `The Wedding of ${bride.nickname} & ${groom.nickname}`,
    description: `Contoh undangan Invits dengan tema ${themeName}.`,
  };
}

type SearchParams = PageProps<"/demo/minimalis-elegan">["searchParams"];
type Props = {
  Theme: ComponentType<ThemeProps>;
  slug: string;
  name: string;
  searchParams: SearchParams;
};

/** Isi semua halaman demo. Yang berbeda hanya temanya. */
export async function DemoPage({ Theme, slug, name, searchParams }: Props) {
  const [activeThemes, music] = await Promise.all([
    getActiveThemes(),
    getDemoMusic(),
  ]);
  // Tema yang disembunyikan admin tidak bisa dipilih.
  const isOffered = !activeThemes || activeThemes.includes(slug);
  const offer = (children: ReactNode) =>
    isOffered && (
      // Hampir semua pengunjung melihat tombolnya, jadi langsung ditampilkan.
      <Suspense fallback={children}>
        <UnlessEditing searchParams={searchParams}>{children}</UnlessEditing>
      </Suspense>
    );

  return (
    <div className="demo">
      {offer(
        <aside
          aria-label="Demo tema"
          className={`${onDemandBrandClass} bar-demo fixed inset-x-0 top-0 z-60 flex h-14 items-center justify-between gap-3 border-b border-invits-garis px-4 sm:px-6`}
        >
          <p className="min-w-0 truncate text-sm">
            Demo <strong className="font-semibold">{name}</strong>
          </p>
          <UseThemeLink slug={slug} name={name} className={smallSolidButton} />
        </aside>,
      )}
      <Theme
        invitation={music ? { ...sampleInvitation, music } : sampleInvitation}
        calendarPath="/demo/kalender"
        rsvp={{ mode: "demo", wishes: sampleWishes, next: null }}
        guestName={searchParams.then(({ to }) => parseGuestName(to))}
        beforeCredit={offer(
          <aside
            aria-label="Gunakan tema ini"
            className={`${onDemandBrandClass} px-6 py-14 text-center`}
          >
            <p className="font-invits-serif text-3xl leading-tight font-semibold text-balance text-invits-cokelat-tua">
              Suka dengan tema ini?
            </p>
            <p className="mt-2 mb-6 text-invits-redup">
              Coba gratis 3 hari dengan nama Anda sendiri.
            </p>
            <UseThemeLink slug={slug} name={name} className={solidButton} />
          </aside>,
        )}
      />
    </div>
  );
}

/** Pemilik yang membandingkan tema dari menu Edit tidak perlu tombolnya. */
async function UnlessEditing({
  searchParams,
  children,
}: {
  searchParams: SearchParams;
  children: ReactNode;
}) {
  return (await searchParams).dari === "edit" ? null : children;
}
