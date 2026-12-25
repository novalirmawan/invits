import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ComponentType, Suspense } from "react";
import { formatDate } from "@/lib/format-date";
import { parseGuestName } from "@/lib/guest-name";
import { getMainEvent } from "@/lib/invitation";
import { getPublicInvitation } from "@/lib/public-invitation";
import { getSiteUrl } from "@/lib/site-url";
import type { ThemeProps } from "@/themes/types";

// Tamu membuka "/<slug>". proxy.ts mencari temanya, lalu mengambil halaman dari
// folder tema itu. Jadi browser hanya mengunduh huruf dan gaya satu tema.

type RouteProps = PageProps<"/tamu/minimalis-elegan/[slug]">;

/** Judul, keterangan, dan gambar yang tampil saat link dikirim di WhatsApp. */
export async function guestMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const [found, siteUrl] = await Promise.all([
    getPublicInvitation(slug),
    getSiteUrl(),
  ]);
  if (!found) return {};

  const { invitation } = found;
  const { bride, groom, coverPhotoUrl } = invitation;
  const title = `The Wedding of ${bride.nickname} & ${groom.nickname}`;
  const event = getMainEvent(invitation);
  const description = event
    ? [formatDate(event.startsAt, event.timeZone), event.venue]
        .filter(Boolean)
        .join(" · ")
    : "Undangan pernikahan";
  // WhatsApp mengabaikan gambar yang terlalu besar, jadi fotonya diperkecil.
  const image = coverPhotoUrl
    ? `/_next/image?url=${encodeURIComponent(coverPhotoUrl)}&w=828&q=75`
    : "/pratinjau-undangan.jpg";
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `/${slug}`,
      images: [image],
    },
    twitter: { card: "summary_large_image" },
    // Undangan bersifat pribadi, jadi tidak perlu muncul di Google.
    robots: { index: false },
  };
}

type Props = RouteProps & { themeId: string; Theme: ComponentType<ThemeProps> };

export function GuestPage(props: Props) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-6">
          Memuat undangan…
        </p>
      }
    >
      <Guest {...props} />
    </Suspense>
  );
}

async function Guest({ themeId, Theme, params, searchParams }: Props) {
  const { slug } = await params;
  const found = await getPublicInvitation(slug);
  if (!found || found.themeId !== themeId) notFound();
  return (
    <Theme
      invitation={found.invitation}
      calendarPath={`/${slug}/kalender`}
      // RSVP dibuka di Milestone 4.
      wishes={null}
      guestName={searchParams.then(({ to }) => parseGuestName(to))}
    />
  );
}
