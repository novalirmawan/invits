import type { Metadata } from "next";
import type { ComponentType } from "react";
import { sampleInvitation, sampleWishes } from "@/data/sample-invitation";
import { parseGuestName } from "@/lib/guest-name";
import type { ThemeProps } from "@/themes/types";

export function demoMetadata(themeName: string): Metadata {
  const { bride, groom } = sampleInvitation;
  return {
    title: `The Wedding of ${bride.nickname} & ${groom.nickname}`,
    description: `Contoh undangan Invits dengan tema ${themeName}.`,
  };
}

type Props = {
  Theme: ComponentType<ThemeProps>;
  searchParams: PageProps<"/demo/minimalis-elegan">["searchParams"];
};

/** Isi semua halaman demo. Yang berbeda hanya temanya. */
export function DemoPage({ Theme, searchParams }: Props) {
  return (
    <Theme
      invitation={sampleInvitation}
      calendarPath="/demo/kalender"
      rsvp={{ mode: "demo", wishes: sampleWishes, next: null }}
      guestName={searchParams.then(({ to }) => parseGuestName(to))}
    />
  );
}
