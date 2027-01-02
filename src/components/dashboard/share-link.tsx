import Link from "next/link";
import {
  cardClass,
  cardTitleClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { CopyButton } from "@/components/invitation/copy-button";
import { editorPath } from "@/lib/edit-steps";

type Props = {
  invitationId: string;
  slug: string;
  url: string;
  isDraft: boolean;
  /** Undangan sedang bisa dibuka tamu */
  isLive: boolean;
};

/** Satu link yang sama untuk semua orang, berbeda dari link pribadi tamu. */
export function ShareLink({ invitationId, slug, url, isDraft, isLive }: Props) {
  return (
    <section className={cardClass}>
      <h2 className={cardTitleClass}>Link umum</h2>
      <p className="mt-1 text-invits-redup">
        Cocok untuk grup, karena semua orang memakai link yang sama.
      </p>
      <p className="mt-4 rounded-2xl bg-invits-krem px-4 py-3 font-semibold break-words select-all">
        {url}
      </p>
      {isLive ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
            <CopyButton
              text={url}
              label="Salin Link"
              className={secondaryButtonClass}
            />
            <a
              // Tanpa domain, supaya tetap di tab dan alamat yang sama.
              href={`/${slug}`}
              className={textLinkClass}
            >
              Buka undangan
            </a>
          </div>
          <p className="mt-4 text-sm text-invits-redup">
            Untuk menyapa tamu dengan namanya, tambahkan{" "}
            <span className="break-words">?to=Nama+Tamu</span> di akhir link.
            Contoh: <span className="break-words">{url}?to=Budi+Santoso</span>
          </p>
        </>
      ) : (
        <>
          <p className="mt-4">
            Link ini belum bisa dibuka tamu, dan tombol Kirim di daftar tamu
            belum tersedia.
          </p>
          <Link
            href={editorPath(invitationId, "/terbitkan")}
            className={textLinkClass}
          >
            {isDraft ? "Terbitkan undangan" : "Lihat Status Undangan"}
          </Link>
        </>
      )}
    </section>
  );
}
