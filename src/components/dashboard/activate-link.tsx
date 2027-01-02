import {
  noticeClass,
  primaryButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { priceText } from "@/data/price";
import { getAdminNumber } from "@/lib/admin-contact";

type Props = {
  title: string;
  url: string;
  /** Hanya link kecil, karena cara utamanya tombol bayar */
  isBackup?: boolean;
};

export function ActivateLink({ title, url, isBackup }: Props) {
  const number = getAdminNumber();
  if (!number) {
    return isBackup ? null : (
      <p className={noticeClass}>
        Nomor WhatsApp admin belum tersedia. Silakan coba lagi nanti.
      </p>
    );
  }
  const message = `Halo Admin Invits, saya ingin mengaktifkan undangan "${title}" (${priceText}).\n${url}`;
  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  if (isBackup) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={textLinkClass}
      >
        Ada kendala? Aktifkan lewat WhatsApp admin
      </a>
    );
  }
  return (
    <div>
      <p className="mb-3">
        <strong>{priceText}</strong> untuk undangan ini. Semua fitur sudah
        termasuk, dan pembayarannya dipandu admin lewat WhatsApp.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButtonClass} w-full sm:w-auto`}
      >
        Aktifkan via WhatsApp Admin
      </a>
    </div>
  );
}
