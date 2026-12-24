import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sampleInvitation, sampleWishes } from "@/data/sample-invitation";
import { parseGuestName } from "@/lib/guest-name";
import { getTheme, themes } from "@/themes";

type Props = PageProps<"/demo/[themeSlug]">;

export function generateStaticParams() {
  return themes.map(({ slug }) => ({ themeSlug: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const theme = getTheme((await params).themeSlug);
  if (!theme) return {};
  const { bride, groom } = sampleInvitation;
  return {
    title: `The Wedding of ${bride.nickname} & ${groom.nickname}`,
    description: `Contoh undangan Invits dengan tema ${theme.name}.`,
  };
}

export default async function DemoPage({ params, searchParams }: Props) {
  const theme = getTheme((await params).themeSlug);
  if (!theme) notFound();

  return (
    <theme.Component
      invitation={sampleInvitation}
      calendarPath="/demo/kalender"
      wishes={sampleWishes}
      guestName={searchParams.then(({ to }) => parseGuestName(to))}
    />
  );
}
