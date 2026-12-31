import type { Metadata } from "next";
import Image from "next/image";
import { ActionButton } from "@/components/admin/action-button";
import { RenameTrack } from "@/components/admin/rename-track";
import { TrackUpload } from "@/components/admin/track-upload";
import { cardClass, cardTitleClass } from "@/components/form-styles";
import { MusicPreview } from "@/components/dashboard/music-preview";
import { getAdminCatalog, requireAdmin } from "@/lib/admin";
import { resolveTrackUrl } from "@/lib/custom-music";
import { themes as builtThemes } from "@/themes";
import {
  deleteTrack,
  setDemoTrack,
  setThemeActive,
  setTrackActive,
} from "./actions";
import { openThemeDemo } from "./demo-actions";

export const metadata: Metadata = { title: "Tema & musik | Admin Invits" };

export default async function CatalogPage() {
  const [{ themes, music }] = await Promise.all([
    getAdminCatalog(),
    requireAdmin(),
  ]);
  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-tight font-semibold text-invits-cokelat-tua">
        Tema &amp; musik
      </h1>
      <p className="mt-1.5 text-invits-redup">
        Yang disembunyikan tidak bisa dipilih lagi. Undangan yang sudah
        memakainya tidak berubah. Edit Demo mengubah nama, foto, acara, dan
        musik di halaman demo tema itu.
      </p>

      <section className={`${cardClass} mt-5`}>
        <h2 className={cardTitleClass}>Tema</h2>
        <ul className="mt-3 divide-y divide-invits-garis">
          {themes.map((theme) => (
            <li key={theme.id} className="flex gap-4 py-4">
              {builtThemes.some(({ slug }) => slug === theme.id) && (
                <Image
                  src={`/landing/tema-${theme.id}.webp`}
                  alt=""
                  width={360}
                  height={760}
                  sizes="5rem"
                  className="h-28 w-20 shrink-0 rounded-xl object-cover object-top"
                />
              )}
              <div className="min-w-0">
                <ItemHeading title={theme.name} item={theme} />
                <p className="text-sm text-invits-redup">
                  Demo: {theme.hasDemo ? "isi sendiri" : "contoh bawaan"}
                </p>
                <div className="flex flex-wrap gap-x-2">
                  {builtThemes.some(({ slug }) => slug === theme.id) && (
                    <ActionButton
                      action={openThemeDemo.bind(null, theme.id)}
                      label="Edit Demo"
                      subject={theme.name}
                    />
                  )}
                  <ActionButton
                    action={setThemeActive.bind(
                      null,
                      theme.id,
                      !theme.isActive,
                    )}
                    label={theme.isActive ? "Sembunyikan" : "Tampilkan"}
                    subject={theme.name}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${cardClass} mt-5`}>
        <h2 className={cardTitleClass}>Musik bawaan</h2>
        {music.length > 0 ? (
          <ul className="mt-3 divide-y divide-invits-garis">
            {music.map((track) => (
              <li key={track.id} className="py-4">
                <ItemHeading title={track.title} item={track} />
                <MusicPreview
                  title={track.title}
                  url={resolveTrackUrl(track.url)}
                />
                {track.isDemo && (
                  <p className="mt-2 text-sm font-medium">
                    {track.isActive
                      ? "Diputar di demo tema yang belum dipilihkan musik"
                      : "Musik demo, tetapi sedang disembunyikan. Demo memakai Melodi contoh."}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap gap-x-2">
                  {track.isActive && !track.isDemo && (
                    <ActionButton
                      action={setDemoTrack.bind(null, track.id)}
                      label="Jadikan musik demo"
                      subject={track.title}
                    />
                  )}
                  <ActionButton
                    action={setTrackActive.bind(
                      null,
                      track.id,
                      !track.isActive,
                    )}
                    label={track.isActive ? "Sembunyikan" : "Tampilkan"}
                    subject={track.title}
                  />
                  <ActionButton
                    action={deleteTrack.bind(null, track.id)}
                    label="Hapus"
                    subject={track.title}
                    isDanger
                    question={
                      track.usage > 0
                        ? `Hapus "${track.title}"? ${track.usage} undangan yang memakainya menjadi tanpa musik.`
                        : `Hapus "${track.title}"?`
                    }
                  />
                </div>
                <RenameTrack id={track.id} title={track.title} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-invits-redup">Belum ada musik.</p>
        )}
        <TrackUpload />
      </section>
    </>
  );
}

function ItemHeading({
  title,
  item,
}: {
  title: string;
  item: { isActive: boolean; usage: number };
}) {
  return (
    <>
      <h3 className="text-lg leading-snug font-semibold wrap-anywhere">
        {title}
      </h3>
      <p className="mt-0.5 text-sm text-invits-redup">
        <span
          className={
            item.isActive
              ? "font-medium text-green-900"
              : "font-medium text-red-900"
          }
        >
          {item.isActive ? "Tampil" : "Disembunyikan"}
        </span>
        , dipakai {item.usage} undangan
      </p>
    </>
  );
}
