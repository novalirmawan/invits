import { primaryButtonClass } from "@/components/form-styles";

type Props = { title: string; url: string };

/** Nomor dari Vercel. "0812-..." ikut diterima, walau yang diminta "62...". */
function getAdminNumber(): string {
  return (process.env.ADMIN_WHATSAPP ?? "").replace(/\D/g, "").replace(/^0/, "62");
}

export function ActivateLink({ title, url }: Props) {
  const number = getAdminNumber();
  if (!number) {
    return (
      <p className="rounded-lg bg-minimalis-kabut p-4">
        Nomor WhatsApp admin belum tersedia. Silakan coba lagi nanti.
      </p>
    );
  }
  const message = `Halo Admin Invits, saya ingin mengaktifkan undangan "${title}".\n${url}`;
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`${primaryButtonClass} w-full sm:w-auto`}
    >
      Aktifkan via WhatsApp Admin
    </a>
  );
}
