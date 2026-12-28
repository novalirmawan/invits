import { noticeClass, primaryButtonClass } from "@/components/form-styles";
import { priceText } from "@/data/price";
import { getAdminNumber } from "@/lib/admin-contact";

type Props = { title: string; url: string };

export function ActivateLink({ title, url }: Props) {
  const number = getAdminNumber();
  if (!number) {
    return (
      <p className={noticeClass}>
        Nomor WhatsApp admin belum tersedia. Silakan coba lagi nanti.
      </p>
    );
  }
  const message = `Halo Admin Invits, saya ingin mengaktifkan undangan "${title}" (${priceText}).\n${url}`;
  return (
    <div>
      <p className="mb-3">
        <strong>{priceText}</strong> untuk undangan ini. Semua fitur sudah
        termasuk, dan pembayarannya dipandu admin lewat WhatsApp.
      </p>
      <a
        href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButtonClass} w-full sm:w-auto`}
      >
        Aktifkan via WhatsApp Admin
      </a>
    </div>
  );
}
